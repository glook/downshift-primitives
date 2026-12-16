// Created by: Andrey Polyakov (andrey@polyakov.im)

import {mergeProps, mergeRefs} from '@react-aria/utils';
import React from 'react';

import {useBaseDownshiftContext} from '../downshiftComboboxContext';
import {useIsDownshiftLoading} from './useIsDownshiftLoading';
import {useStableRefCallback} from './useStableRefCallback';

/**
 * Props of the node downshift knows as the menu: the Listbox, or the Popup
 * around it.
 */
export const useDownshiftMenu = (
    componentName: string,
    props: React.HTMLAttributes<HTMLDivElement>,
    ...refs: Array<React.Ref<HTMLDivElement> | undefined>
) => {
    const isLoading = useIsDownshiftLoading();
    const {loadingState, dropdownMenuFloatingProps, downshiftProps, items} =
        useBaseDownshiftContext(componentName);
    const {getMenuProps, isOpen} = downshiftProps;
    const {strategy, x, y} = dropdownMenuFloatingProps;
    const {style, ...rest} = props;

    const menuProps = getMenuProps<React.HTMLAttributes<HTMLDivElement>>({
        style: {
            position: strategy,
            top: y ?? 0,
            left: x ?? 0,
            ...style,
        },
        ...rest,
    }) as React.HTMLAttributes<HTMLDivElement> & {
        ref?: React.Ref<HTMLDivElement>;
    };

    // downshift's own ref comes back inside menuProps; React gets one stable
    // callback that fans out to it, floating-ui and the callers' refs
    const ref = useStableRefCallback<HTMLDivElement>(
        mergeRefs(
            menuProps.ref as React.Ref<HTMLDivElement>,
            dropdownMenuFloatingProps.refs.setFloating,
            ...refs,
        ) as React.Ref<HTMLDivElement>,
    );

    return {
        menuProps,
        ref,
        stateAttributes: {
            'data-is-open': isOpen,
            'data-has-error': isOpen && loadingState === 'error',
            'data-is-loading': isOpen && isLoading,
            'data-loading-state': loadingState,
            'data-has-no-items': isOpen && !items.length,
        },
    };
};
