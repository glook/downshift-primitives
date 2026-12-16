// Created by: Andrey Polyakov (andrey@polyakov.im)

import React from 'react';

/**
 * Menu props that belong to the list itself when a Popup owns the menu element.
 * No provider means the Listbox is the menu element on its own.
 */
export interface DownshiftPopupContextValue {
    listProps: React.HTMLAttributes<HTMLDivElement>;
}

export const DownshiftPopupContext =
    React.createContext<DownshiftPopupContextValue | null>(null);
