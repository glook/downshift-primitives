// Created by: Andrey Polyakov (andrey@polyakov.im)

import {Slot} from '@radix-ui/react-slot';
import {mergeProps, mergeRefs} from '@react-aria/utils';
import React, {useContext, useEffect} from 'react';

import {useBaseDownshiftContext} from './downshiftComboboxContext';
import {DownshiftPopupContext} from './downshiftPopupContext';
import {useDownshiftMenu} from './hooks/useDownshiftMenu';
import {useStableRefCallback} from './hooks/useStableRefCallback';
import {renderInPortal} from './renderInPortal';
import * as Radix from '@radix-ui/react-primitive';

export type DownshiftListboxElement = HTMLDivElement;
export type DownshiftListboxProps = React.ComponentPropsWithoutRef<
    typeof Radix.Primitive.div
> & {
    /**
     * Renders the listbox into `document.body` (`true`) or into the given
     * element. The container must exist on the first render - the caller owns
     * that guarantee. Client-only: on the server the listbox renders nothing.
     */
    portal?: boolean | Element;
};

const useScrollTopOnFilter = (
    ref: React.RefObject<DownshiftListboxElement | null>,
) => {
    const {downshiftProps} = useBaseDownshiftContext('DownshiftListBox');
    const {inputValue} = downshiftProps;

    useEffect(() => {
        if (ref.current) {
            ref.current.scrollTop = 0;
        }
    }, [inputValue]);
};

const MenuListbox = React.forwardRef<
    DownshiftListboxElement,
    DownshiftListboxProps
>((props: DownshiftListboxProps, ref): React.ReactElement | null => {
    const {listBoxProps} = useBaseDownshiftContext('DownshiftListBox');
    const {children, style, asChild, portal, ...rest} = props;
    const Component = asChild ? Slot : 'div';
    const listboxRef = React.useRef<DownshiftListboxElement>(null);

    const menu = useDownshiftMenu(
        'DownshiftListBox',
        {style, ...mergeProps(rest, listBoxProps)},
        ref,
        listboxRef,
    );
    useScrollTopOnFilter(listboxRef);

    return renderInPortal(
        <Component {...menu.menuProps} ref={menu.ref} {...menu.stateAttributes}>
            {children}
        </Component>,
        portal,
    );
});

// positioning, portal and visibility belong to the Popup here
const PopupListbox = React.forwardRef<
    DownshiftListboxElement,
    DownshiftListboxProps
>((props: DownshiftListboxProps, ref): React.ReactElement => {
    const {listBoxProps, isActionFocused, blurAction} =
        useBaseDownshiftContext('DownshiftListBox');
    const popup = useContext(DownshiftPopupContext)!;
    const {children, asChild, portal: _portal, ...rest} = props;
    const Component = asChild ? Slot : 'div';
    const listboxRef = React.useRef<DownshiftListboxElement>(null);
    const stableRef = useStableRefCallback<DownshiftListboxElement>(
        mergeRefs(ref, listboxRef) as React.Ref<DownshiftListboxElement>,
    );
    useScrollTopOnFilter(listboxRef);

    return (
        <Component
            {...mergeProps(rest, listBoxProps, {
                // the pointer is back on the options: they take the highlight
                onMouseMove: isActionFocused ? blurAction : undefined,
            })}
            {...popup.listProps}
            ref={stableRef}
        >
            {children}
        </Component>
    );
});

export const DownshiftListbox = React.forwardRef<
    DownshiftListboxElement,
    DownshiftListboxProps
>((props, ref): React.ReactElement => {
    const Component = useContext(DownshiftPopupContext)
        ? PopupListbox
        : MenuListbox;

    return <Component {...props} ref={ref} />;
});

export const Listbox = DownshiftListbox;
