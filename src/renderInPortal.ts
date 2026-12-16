// Created by: Andrey Polyakov (andrey@polyakov.im)

import React from 'react';
import {createPortal} from 'react-dom';

export const renderInPortal = (
    node: React.ReactElement,
    portal: boolean | Element | undefined,
): React.ReactElement | null => {
    if (!portal) {
        return node;
    }
    if (typeof document === 'undefined') {
        return null;
    }
    return createPortal(node, portal === true ? document.body : portal);
};
