import React from 'react';

export const Badge = ({ children, status }) => {
    const statusClasses = {
        'Draft': 'bg-gray-100 text-gray-800',
        'In Review': 'bg-yellow-100 text-yellow-800',
        'Approved': 'bg-green-100 text-green-800',
        'Rejected': 'bg-red-100 text-red-800',
        'default': 'bg-gray-100 text-gray-800'
    };

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status] || statusClasses.default}`}>
            {children}
        </span>
    );
};
