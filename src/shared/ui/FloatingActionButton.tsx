import React, { useState } from 'react';
import { PlusIcon, XIcon } from '../../constants';

interface FABAction {
    id: string;
    label: string;
    icon: React.ReactNode;
    color?: string;
    onClick: () => void;
}

interface FloatingActionButtonProps {
    actions: FABAction[];
    mainIcon?: React.ReactNode;
    position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
}

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
    actions,
    mainIcon = <PlusIcon className="w-6 h-6" />,
    position = 'bottom-right',
}) => {
    const [isOpen, setIsOpen] = useState(false);
    
    const positionClasses = {
        'bottom-right': 'bottom-6 right-6',
        'bottom-left': 'bottom-6 left-6',
        'bottom-center': 'bottom-6 left-1/2 -translate-x-1/2',
    };
    
    const handleToggle = () => {
        setIsOpen(!isOpen);
    };
    
    const handleActionClick = (action: FABAction) => {
        action.onClick();
        setIsOpen(false);
    };
    
    return (
        <>
            {/* Backdrop - Apple design: dim to focus */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 fab-backdrop"
                    onClick={() => setIsOpen(false)}
                    style={{ touchAction: 'manipulation' }}
                />
            )}
            
            {/* FAB Container - Safe area aware */}
            <div 
                className={`fixed ${positionClasses[position]} z-50`}
                style={{ 
                    paddingBottom: 'var(--safe-area-inset-bottom, 0px)',
                    paddingRight: position === 'bottom-right' ? 'var(--safe-area-inset-right, 0px)' : undefined,
                    paddingLeft: position === 'bottom-left' ? 'var(--safe-area-inset-left, 0px)' : undefined,
                }}
            >
                {/* Action Buttons - Apple design: stagger with spring feel */}
                <div
                    className={`absolute bottom-16 right-0 flex flex-col-reverse gap-3 fab-actions ${
                        isOpen ? 'fab-actions-open' : 'fab-actions-closed'
                    }`}
                >
                    {actions.map((action, index) => (
                        <div
                            key={action.id}
                            className="flex items-center gap-3 fab-action-item"
                            style={{
                                animationDelay: `${index * 30}ms`, // Faster stagger: 30ms
                            }}
                        >
                            {/* Label - Apple design: translucent material */}
                            <div className="fab-label">
                                <span className="text-sm font-semibold text-brand-text-light">
                                    {action.label}
                                </span>
                            </div>
                            
                            {/* Action Button - Touch optimized */}
                            <button
                                onClick={() => handleActionClick(action)}
                                className="fab-action-button"
                                style={{
                                    backgroundColor: action.color || 'var(--color-accent)',
                                }}
                                title={action.label}
                                aria-label={action.label}
                            >
                                {action.icon}
                            </button>
                        </div>
                    ))}
                </div>
                
                {/* Main FAB - Apple design: responsive spring */}
                <button
                    onClick={handleToggle}
                    className={`fab-main ${isOpen ? 'fab-main-open' : ''}`}
                    aria-label={isOpen ? "Tutup menu" : "Buka menu aksi cepat"}
                    aria-expanded={isOpen}
                >
                    <div className={`fab-icon ${isOpen ? 'fab-icon-close' : 'fab-icon-plus'}`}>
                        {isOpen ? <XIcon className="w-6 h-6" /> : mainIcon}
                    </div>
                </button>
            </div>
            
            <style>{`
                /* Apple Design: Spring animations with proper easing */
                .fab-backdrop {
                    animation: fab-backdrop-in 220ms cubic-bezier(0.23, 1, 0.32, 1);
                }
                
                .fab-actions {
                    transition: opacity 220ms cubic-bezier(0.23, 1, 0.32, 1),
                                transform 220ms cubic-bezier(0.23, 1, 0.32, 1);
                }
                
                .fab-actions-open {
                    opacity: 1;
                    transform: translateY(0);
                    pointer-events: auto;
                }
                
                .fab-actions-closed {
                    opacity: 0;
                    transform: translateY(8px) scale(0.95);
                    pointer-events: none;
                }
                
                /* Apple Design: Non-uniform stagger (30-80ms) */
                .fab-action-item {
                    animation: fab-action-in 180ms cubic-bezier(0.23, 1, 0.32, 1) both;
                }
                
                @keyframes fab-action-in {
                    from {
                        opacity: 0;
                        transform: translateY(8px) scale(0.95);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }
                
                /* Apple Design: Translucent material */
                .fab-label {
                    background: rgba(255, 255, 255, 0.85);
                    backdrop-filter: blur(20px) saturate(180%);
                    -webkit-backdrop-filter: blur(20px) saturate(180%);
                    padding: 0.5rem 0.75rem;
                    border-radius: 0.75rem;
                    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
                    border: 1px solid rgba(255, 255, 255, 0.4);
                    white-space: nowrap;
                    transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1);
                }
                
                /* Touch feedback on press */
                .fab-action-button {
                    width: 3rem;
                    height: 3rem;
                    min-width: 48px; /* Touch target */
                    min-height: 48px;
                    border-radius: 50%;
                    color: white;
                    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.16);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1);
                    touch-action: manipulation;
                    -webkit-tap-highlight-color: transparent;
                    user-select: none;
                    -webkit-user-select: none;
                    -webkit-touch-callout: none;
                    flex-shrink: 0;
                }
                
                .fab-action-button:active {
                    transform: scale(0.92);
                }
                
                @media (hover: hover) and (pointer: fine) {
                    .fab-action-button:hover {
                        transform: scale(1.08);
                        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
                    }
                    
                    .fab-label:hover {
                        transform: translateX(-2px);
                    }
                }
                
                /* Main FAB - Apple design: responsive spring */
                .fab-main {
                    width: 3.5rem;
                    height: 3.5rem;
                    min-width: 56px;
                    min-height: 56px;
                    border-radius: 50%;
                    background: var(--color-accent);
                    color: white;
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.24);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1),
                                box-shadow 140ms cubic-bezier(0.23, 1, 0.32, 1);
                    touch-action: manipulation;
                    -webkit-tap-highlight-color: transparent;
                    user-select: none;
                    -webkit-user-select: none;
                    -webkit-touch-callout: none;
                    border: none;
                    cursor: pointer;
                    flex-shrink: 0;
                }
                
                .fab-main:active {
                    transform: scale(0.92);
                }
                
                @media (hover: hover) and (pointer: fine) {
                    .fab-main:hover {
                        transform: scale(1.05);
                        box-shadow: 0 12px 40px rgba(0, 0, 0, 0.28);
                    }
                }
                
                /* Icon rotation - Spring feel */
                .fab-icon {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: transform 220ms cubic-bezier(0.32, 0.72, 0, 1);
                }
                
                .fab-icon-close {
                    transform: rotate(135deg);
                }
                
                .fab-icon-plus {
                    transform: rotate(0deg);
                }
                
                /* Backdrop animation */
                @keyframes fab-backdrop-in {
                    from {
                        opacity: 0;
                    }
                    to {
                        opacity: 1;
                    }
                }
                
                /* Reduced motion support */
                @media (prefers-reduced-motion: reduce) {
                    .fab-backdrop,
                    .fab-actions,
                    .fab-action-item,
                    .fab-action-button,
                    .fab-label,
                    .fab-main,
                    .fab-icon {
                        animation: none !important;
                        transition: opacity 200ms ease !important;
                        transform: none !important;
                    }
                    
                    .fab-actions-closed {
                        display: none;
                    }
                }
            `}</style>
        </>
    );
};

export default FloatingActionButton;
