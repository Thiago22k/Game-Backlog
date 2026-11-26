import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * A custom, styled select component to replace the native <select>.
 * 
 * Props:
 * - options: Array of { value, label }
 * - value: Selected value
 * - onChange: Function called with new value
 * - className: Additional classes for the trigger button
 * - align: 'left' | 'right' (default: 'left') for the dropdown menu
 */
const CustomSelect = ({
    options,
    value,
    onChange,
    className = '',
    containerClassName = 'inline-block',
    align = 'left',
    disabled = false
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    const selectedOption = options.find(opt => opt.value === value) || options[0];

    // Close when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleToggle = () => {
        if (!disabled) {
            setIsOpen(!isOpen);
        }
    };

    return (
        <div className={`relative ${containerClassName}`} ref={containerRef}>
            {/* Trigger Button */}
            <button
                type="button"
                onClick={handleToggle}
                disabled={disabled}
                className={`flex items-center justify-between gap-3 rounded-xl bg-surface-card px-4 py-2 text-sm text-ink-primary transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${disabled
                        ? 'cursor-not-allowed opacity-40'
                        : 'cursor-pointer hover:bg-surface-hover active:scale-95'
                    } ${className}`}
            >
                <span className="font-medium">{selectedOption?.label}</span>
                <ChevronDown
                    size={16}
                    className={`text-ink-secondary transition-transform duration-200 ${isOpen ? 'rotate-180' : ''
                        }`}
                />
            </button>

            {/* Dropdown Menu */}
            {isOpen && !disabled && (
                <div
                    className={`animate-in fade-in zoom-in absolute z-50 mt-2 w-max min-w-[160px] origin-top rounded-xl border border-line bg-surface-elevated py-1.5 shadow-2xl shadow-black/70 duration-200 ${align === 'right' ? 'right-0' : 'left-0'
                        }`}
                >
                    {options.map((option) => {
                        const isSelected = value === option.value;
                        return (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => {
                                    onChange(option.value);
                                    setIsOpen(false);
                                }}
                                className={`group flex w-full cursor-pointer items-center justify-between px-4 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${isSelected
                                        ? 'bg-selection-bg font-semibold text-selection'
                                        : 'text-ink-secondary hover:bg-surface-hover hover:text-ink-primary'
                                    }`}
                            >
                                {option.label}
                                {isSelected && (
                                    <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-selection" />
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default CustomSelect;
