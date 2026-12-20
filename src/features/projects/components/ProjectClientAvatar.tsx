import React from 'react';
import { Client } from '../../../types';
import { getInitials as buildInitials } from '../../../utils/formatters';

interface ProjectClientAvatarProps {
    client?: Client;
    name: string;
    className?: string;
}

const getInitials = (name: string) => buildInitials(name, '?');

const ProjectClientAvatar: React.FC<ProjectClientAvatarProps> = ({ client, name, className = '' }) => (
    <span className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-brand-accent/20 bg-brand-accent/10 text-[10px] font-bold text-brand-accent ${className}`}>
        {client?.avatarUrl ? (
            <img src={client.avatarUrl} alt={`${name} avatar`} className="h-full w-full object-cover"  loading="lazy" decoding="async" />
        ) : (
            getInitials(name)
        )}
    </span>
);

export default ProjectClientAvatar;
