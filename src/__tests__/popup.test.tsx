// Created by: Andrey Polyakov (andrey@polyakov.im)

import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, {useState} from 'react';
import {describe, expect, test, vi} from 'vitest';

import {
    Input,
    ListBoxItems,
    Listbox,
    ListboxAction,
    MultiCombobox,
    Option,
    Popup,
    Trigger,
} from '../index';
import {CITIES, City, createGetItemsMock} from './fixtures';

interface HarnessProps {
    withAction?: boolean;
    actionDisabled?: boolean;
    portal?: boolean;
    onAction?: () => void;
    onChange?: (items: City[]) => void;
}

const Harness = (props: HarnessProps): React.ReactElement => {
    const [selectedItems, setSelectedItems] = useState<City[]>([]);
    const [getItems] = useState(() => createGetItemsMock());

    return (
        <>
            <MultiCombobox<City, number>
                selectedItems={selectedItems}
                onChange={(items) => {
                    props.onChange?.(items);
                    setSelectedItems(items);
                }}
                getItems={getItems}
                getOptionValue={(city) => String(city.id)}
                renderSelectedItem={(city) => city.name}
                keepSelectedItems={true}
            >
                <Trigger asChild={true}>
                    <div>
                        <Input />
                    </div>
                </Trigger>
                <Popup portal={props.portal} data-testid="popup">
                    <p>Header</p>
                    {props.withAction !== false && (
                        <ListboxAction
                            disabled={props.actionDisabled}
                            onClick={props.onAction}
                        >
                            Action
                        </ListboxAction>
                    )}
                    <Listbox>
                        <ListBoxItems<City>>
                            {({values}) =>
                                values.map((value) => (
                                    <Option key={value.value} value={value}>
                                        {value.rawValue.name}
                                    </Option>
                                ))
                            }
                        </ListBoxItems>
                    </Listbox>
                </Popup>
            </MultiCombobox>
            <button type="button">Next field</button>
        </>
    );
};

const open = async (props: HarnessProps = {}) => {
    const user = userEvent.setup();
    const utils = render(<Harness {...props} />);
    const input = screen.getByRole('combobox') as HTMLInputElement;

    await user.click(input);
    await waitFor(() =>
        expect(screen.getAllByRole('option')).toHaveLength(CITIES.length),
    );

    return {...utils, user, input, popup: screen.getByTestId('popup')};
};

const action = (): HTMLElement => screen.getByRole('button', {name: 'Action'});

describe('DownshiftPopup', () => {
    test('keeps the header outside the listbox the input controls', async () => {
        const {input, popup} = await open();
        const listbox = screen.getByRole('listbox');

        expect(popup).toContainElement(listbox);
        expect(listbox).not.toHaveTextContent('Header');
        expect(listbox).toHaveAttribute(
            'id',
            input.getAttribute('aria-controls'),
        );
        expect(popup).not.toHaveAttribute('role');
        expect(popup).toHaveAttribute('data-is-open', 'true');
    });

    test('a click on the header does not close the popup', async () => {
        const {user, popup} = await open();

        await user.click(screen.getByText('Header'));

        expect(popup).toHaveAttribute('data-is-open', 'true');
    });

    test('options are still selectable', async () => {
        const onChange = vi.fn();
        const {user} = await open({onChange});

        await user.click(screen.getByRole('option', {name: 'Berlin'}));

        expect(onChange).toHaveBeenCalledWith([
            expect.objectContaining({name: 'Berlin'}),
        ]);
    });

    test('renders into document.body in portal mode', async () => {
        const {popup, container} = await open({portal: true});

        expect(popup.parentElement).toBe(document.body);
        expect(container).not.toContainElement(popup);
    });
});

describe('DownshiftListboxAction', () => {
    test('Tab moves virtual focus to the action, DOM focus stays', async () => {
        const {user, input} = await open();

        await user.tab();

        expect(input).toHaveFocus();
        expect(input).toHaveAttribute('aria-activedescendant', action().id);
        expect(action()).toHaveAttribute('data-is-focused', 'true');
    });

    test('Space and Enter activate it, no option gets selected', async () => {
        const onAction = vi.fn();
        const onChange = vi.fn();
        const {user, input} = await open({onAction, onChange});

        await user.keyboard('{ArrowDown}');
        await user.tab();
        await user.keyboard(' ');
        await user.keyboard('{Enter}');

        expect(onAction).toHaveBeenCalledTimes(2);
        expect(onChange).not.toHaveBeenCalled();
        expect(input).toHaveValue('');
    });

    test('no option is highlighted while the action is focused', async () => {
        const {user} = await open();

        await user.keyboard('{ArrowDown}');
        await user.tab();

        expect(
            screen
                .getAllByRole('option')
                .filter((o) => o.getAttribute('data-is-active') === 'true'),
        ).toHaveLength(0);
    });

    test('the pointer over the list takes the highlight back', async () => {
        const {user, input} = await open();
        const option = screen.getAllByRole('option')[1];

        await user.tab();
        await user.hover(option);

        expect(action()).toHaveAttribute('data-is-focused', 'false');
        expect(option).toHaveAttribute('data-is-active', 'true');
        expect(input).toHaveAttribute('aria-activedescendant', option.id);
    });

    test('typing returns to the input', async () => {
        const {user, input} = await open();

        await user.tab();
        await user.keyboard('b');

        expect(input).toHaveValue('b');
        expect(action()).toHaveAttribute('data-is-focused', 'false');
    });

    test('Shift+Tab returns to the input, a second Tab leaves it', async () => {
        const {user, input} = await open();

        await user.tab();
        await user.tab({shift: true});

        expect(input).toHaveFocus();
        expect(action()).toHaveAttribute('data-is-focused', 'false');

        await user.tab();
        await user.tab();

        expect(input).not.toHaveFocus();
    });

    test('Escape closes the popup from the action', async () => {
        const {user, popup} = await open();

        await user.tab();
        await user.keyboard('{Escape}');

        expect(popup).toHaveAttribute('data-is-open', 'false');
        expect(action()).toHaveAttribute('data-is-focused', 'false');
    });

    test('a click activates it and keeps DOM focus on the input', async () => {
        const onAction = vi.fn();
        const {user, input, popup} = await open({onAction});

        await user.click(action());

        expect(onAction).toHaveBeenCalledTimes(1);
        expect(input).toHaveFocus();
        expect(popup).toHaveAttribute('data-is-open', 'true');
    });

    test('a disabled action is skipped by Tab', async () => {
        const {user, input} = await open({actionDisabled: true});

        await user.tab();

        expect(input).not.toHaveFocus();
    });

    test('without an action Tab leaves the input as before', async () => {
        const {user, input} = await open({withAction: false});

        await user.tab();

        expect(input).not.toHaveFocus();
    });
});
