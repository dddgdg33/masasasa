import React from 'react';
import { Client } from '../../../../types';
import { getInitials } from '../../../../utils/formatters';

interface ClientAvatarProps {
    client?: Client | null;
    name: string;
    className: string;
}

export const ClientAvatar: React.FC<ClientAvatarProps> = ({ client, name, className }) => (
    <div className={`${className} rounded-full overflow-hidden shrink-0 bg-brand-accent/10 flex items-center justify-center text-[9px] font-bold text-brand-accent`}>
        {client?.avatarUrl ? (
            <img src={client.avatarUrl} alt={`${name} avatar`} className="w-full h-full object-cover" loading="lazy" decoding="async" />
        ) : (
            getInitials(name)
        )}
    </div>
);
