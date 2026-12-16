// Created by: Andrey Polyakov (andrey@polyakov.im)

import React, {useEffect, useRef, useState} from 'react';

import {preventDownshiftDefault} from '../utils';

const MODIFIER_KEYS = ['Shift', 'Control', 'Alt', 'Meta'];

export interface ListboxActionState {
    actionRef: React.MutableRefObject<HTMLElement | null>;
    isActionFocused: boolean;
    blurAction: () => void;
    onInputKeyDownCapture: (event: React.KeyboardEvent) => void;
    onInputBlurCapture: () => void;
}

/**
 * Keyboard access to the popup action. Focus is virtual, like the option
 * highlight: DOM focus stays on the input, so blur never closes the menu.
 */
export const useListboxAction = (isOpen: boolean): ListboxActionState => {
    const actionRef = useRef<HTMLElement | null>(null);
    const [isActionFocused, setIsActionFocused] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            setIsActionFocused(false);
        }
    }, [isOpen]);

    const blurAction = () => setIsActionFocused(false);

    const onInputKeyDownCapture = (event: React.KeyboardEvent) => {
        const action = actionRef.current;
        if (!action || !isOpen || MODIFIER_KEYS.includes(event.key)) {
            return;
        }

        if (!isActionFocused) {
            if (
                event.key === 'Tab' &&
                !event.shiftKey &&
                !action.matches(':disabled')
            ) {
                event.preventDefault();
                setIsActionFocused(true);
            }
            return;
        }

        if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            preventDownshiftDefault(event);
            action.click();
            return;
        }

        if (event.key === 'Tab' && event.shiftKey) {
            event.preventDefault();
        }
        blurAction();
    };

    return {
        actionRef,
        isActionFocused: isOpen && isActionFocused,
        onInputKeyDownCapture,
        blurAction,
        onInputBlurCapture: blurAction,
    };
};
