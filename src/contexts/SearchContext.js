import React, { createContext, useState } from 'react';
import { useContext } from 'react';

export const SearchContext = createContext();

export const SearchProvider = ({ children }) => {
    const [search, setSearch] = React.useState("");

    return (
        <SearchContext.Provider value={{ search, setSearch }}>
            {children}
        </SearchContext.Provider>
    );
};

export const useSearch = () => useContext(SearchContext);