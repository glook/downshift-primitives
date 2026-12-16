// Created by: Andrey Polyakov (andrey@polyakov.im)

import {Slot} from '@radix-ui/react-slot';
import * as Radix from '@radix-ui/react-primitive';
import React from 'react';

import {DownshiftPopupContext} from './downshiftPopupContext';
import {useDownshiftMenu} from './hooks/useDownshiftMenu';
import {renderInPortal} from './renderInPortal';

export type DownshiftPopupElement = HTMLDivElement;
export type DownshiftPopupProps = React.ComponentPropsWithoutRef<
    typeof Radix.Primitive.div
> & {
    /** Same as on the Listbox; inside a Popup the portal is set here. */
    portal?: boolean | Element;
};

/**
 * Surface around the Listbox for content that is not an option: a header, a
 * ListboxAction, a footer. Clicks inside it do not close the menu.
 */
export const DownshiftPopup = React.forwardRef<
    DownshiftPopupElement,
    DownshiftPopupProps
>((props, ref): React.ReactElement | null => {
    const {children, asChild, portal, ...rest} = props;
    const Component = asChild ? Slot : 'div';
    const menu = useDownshiftMenu('DownshiftPopup', rest, ref);
    const {
        id,
        role,
        'aria-labelledby': labelledBy,
        ...popupProps
    } = menu.menuProps;

    return renderInPortal(
        <DownshiftPopupContext.Provider
            value={{listProps: {id, role, 'aria-labelledby': labelledBy}}}
        >
            <Component {...popupProps} ref={menu.ref} {...menu.stateAttributes}>
                {children}
            </Component>
        </DownshiftPopupContext.Provider>,
        portal,
    );
});

export const Popup = DownshiftPopup;
