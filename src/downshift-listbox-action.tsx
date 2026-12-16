// Created by: Andrey Polyakov (andrey@polyakov.im)

import {Slot} from '@radix-ui/react-slot';
import {mergeProps} from '@react-aria/utils';
import React from 'react';

import {
    useBaseDownshiftContext,
    useDownshiftMultiComboboxContext,
} from './downshiftComboboxContext';
import {useStableRefCallback} from './hooks/useStableRefCallback';

/** A button by default, any control with asChild. */
export type DownshiftListboxActionElement = HTMLElement;
export type DownshiftListboxActionProps =
    React.ComponentPropsWithoutRef<'button'> & {
        /** The child has to be the control itself: it is what gets clicked and announced. */
        asChild?: boolean;
    };

const MultiComboboxListboxAction = React.forwardRef<
    DownshiftListboxActionElement,
    DownshiftListboxActionProps
>((props, ref): React.ReactElement => {
    const {asChild, ...rest} = props;
    const {actionRef, actionId, isActionFocused} =
        useDownshiftMultiComboboxContext('DownshiftListboxAction');
    const stableRef = useStableRefCallback<DownshiftListboxActionElement>(
        (node) => {
            actionRef.current = node;
            if (typeof ref === 'function') {
                ref(node);
            } else if (ref) {
                ref.current = node;
            }
        },
    );
    const Component = asChild ? Slot : 'button';

    return (
        <Component
            {...mergeProps(rest, {
                // DOM focus has to stay on the input, or the menu closes
                onMouseDown: (event: React.MouseEvent) =>
                    event.preventDefault(),
            })}
            {...(!asChild && {type: 'button' as const})}
            id={rest.id ?? actionId}
            tabIndex={-1}
            data-is-focused={isActionFocused}
            ref={stableRef}
        />
    );
});

/**
 * A control inside the popup that the keyboard reaches from the input: Tab moves
 * to it, Space and Enter click it. Multi-combobox only.
 */
export const DownshiftListboxAction = React.forwardRef<
    DownshiftListboxActionElement,
    DownshiftListboxActionProps
>((props, ref): React.ReactElement | null => {
    const {type} = useBaseDownshiftContext('DownshiftListboxAction');

    return type === 'multi-combobox' ? (
        <MultiComboboxListboxAction {...props} ref={ref} />
    ) : null;
});

export const ListboxAction = DownshiftListboxAction;
