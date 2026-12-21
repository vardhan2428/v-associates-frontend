"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  label: string;
  value: string;
  description?: string;
  disabled?: boolean;
}

export interface SelectProps {
  id?: string;
  name?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  disabled?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  clearable?: boolean;
  error?: boolean | string;
  size?: "sm" | "md" | "lg";
  className?: string;
  triggerClassName?: string;
  emptyMessage?: string;
}

const SIZE_CLASSES: Record<NonNullable<SelectProps["size"]>, string> = {
  sm: "h-9 px-3 text-xs",
  md: "h-10 px-3 text-sm",
  lg: "h-11 px-3.5 text-sm",
};

export function Select({
  id,
  name,
  value,
  options,
  onChange,
  placeholder = "Select an option",
  ariaLabel,
  ariaLabelledBy,
  disabled = false,
  searchable = false,
  searchPlaceholder = "Search options...",
  clearable = false,
  error,
  size = "md",
  className,
  triggerClassName,
  emptyMessage = "No options found.",
}: SelectProps) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listboxId = `${triggerId}-listbox`;

  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [openUpward, setOpenUpward] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectedOption = useMemo(
    () => options.find((option) => option.value === value),
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return options;
    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(query) ||
        option.description?.toLowerCase().includes(query)
    );
  }, [options, search]);

  const closeMenu = useCallback((restoreFocus = false) => {
    setIsOpen(false);
    setSearch("");
    setActiveIndex(-1);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const findNextEnabledIndex = useCallback(
    (startIndex: number, direction: 1 | -1) => {
      if (filteredOptions.length === 0) return -1;
      let index = startIndex;
      for (let i = 0; i < filteredOptions.length; i += 1) {
        index =
          (index + direction + filteredOptions.length) %
          filteredOptions.length;
        if (!filteredOptions[index].disabled) {
          return index;
        }
      }
      return -1;
    },
    [filteredOptions]
  );

  const openMenu = useCallback(
    (preferredIndex?: number) => {
      if (disabled) return;

      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        setOpenUpward(spaceBelow < 260 && spaceAbove > spaceBelow);
      }

      setSearch("");
      const selectedIdx = options.findIndex(
        (opt) => opt.value === value && !opt.disabled
      );
      const firstEnabledIdx = options.findIndex((opt) => !opt.disabled);
      setActiveIndex(
        preferredIndex ?? (selectedIdx >= 0 ? selectedIdx : firstEnabledIdx)
      );
      setIsOpen(true);
    },
    [disabled, options, value]
  );

  const handleSelect = useCallback(
    (option: SelectOption) => {
      if (option.disabled) return;
      onChange(option.value);
      closeMenu(true);
    },
    [onChange, closeMenu]
  );

  // Close when clicking outside
  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        closeMenu(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isOpen, closeMenu]);

  // Focus search input when searchable menu opens
  useEffect(() => {
    if (isOpen && searchable) {
      searchInputRef.current?.focus();
    }
  }, [isOpen, searchable]);

  // Keep active option visible in scrollable listbox
  useEffect(() => {
    if (!isOpen || activeIndex < 0) return;
    optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [isOpen, activeIndex]);

  function handleTriggerKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;

    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault();
        if (!isOpen) {
          openMenu();
        } else {
          setActiveIndex((prev) => findNextEnabledIndex(prev, 1));
        }
        break;
      }
      case "ArrowUp": {
        e.preventDefault();
        if (!isOpen) {
          const lastEnabled = [...options]
            .map((opt, idx) => ({ opt, idx }))
            .filter(({ opt }) => !opt.disabled)
            .pop()?.idx;
          openMenu(lastEnabled ?? -1);
        } else {
          setActiveIndex((prev) => findNextEnabledIndex(prev, -1));
        }
        break;
      }
      case "Home": {
        if (isOpen) {
          e.preventDefault();
          setActiveIndex(findNextEnabledIndex(-1, 1));
        }
        break;
      }
      case "End": {
        if (isOpen) {
          e.preventDefault();
          setActiveIndex(findNextEnabledIndex(0, -1));
        }
        break;
      }
      case "Enter":
      case " ": {
        e.preventDefault();
        if (!isOpen) {
          openMenu();
        } else if (activeIndex >= 0 && filteredOptions[activeIndex]) {
          handleSelect(filteredOptions[activeIndex]);
        }
        break;
      }
      case "Escape": {
        if (isOpen) {
          e.preventDefault();
          closeMenu(true);
        }
        break;
      }
      case "Tab": {
        if (isOpen) {
          closeMenu(false);
        }
        break;
      }
      default:
        break;
    }
  }

  function handleSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault();
        setActiveIndex((prev) => findNextEnabledIndex(prev, 1));
        break;
      }
      case "ArrowUp": {
        e.preventDefault();
        setActiveIndex((prev) => findNextEnabledIndex(prev, -1));
        break;
      }
      case "Enter": {
        e.preventDefault();
        if (activeIndex >= 0 && filteredOptions[activeIndex]) {
          handleSelect(filteredOptions[activeIndex]);
        } else {
          const firstEnabled = filteredOptions.find((opt) => !opt.disabled);
          if (firstEnabled) handleSelect(firstEnabled);
        }
        break;
      }
      case "Escape": {
        e.preventDefault();
        closeMenu(true);
        break;
      }
      case "Tab": {
        closeMenu(false);
        break;
      }
      default:
        break;
    }
  }

  const hasError = Boolean(error);
  const activeOptionId =
    isOpen && activeIndex >= 0 && filteredOptions[activeIndex]
      ? `${listboxId}-option-${activeIndex}`
      : undefined;

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      {name && <input type="hidden" name={name} value={value} />}

      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={activeOptionId}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-invalid={hasError || undefined}
        onClick={() => (isOpen ? closeMenu(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-lg border bg-background text-left outline-none transition focus-visible:border-brand-green focus-visible:ring-2 focus-visible:ring-brand-green/20",
          SIZE_CLASSES[size],
          hasError
            ? "border-destructive"
            : isOpen
              ? "border-brand-green ring-2 ring-brand-green/20"
              : "border-border",
          disabled
            ? "cursor-not-allowed opacity-50"
            : "cursor-pointer hover:border-primary/50",
          triggerClassName
        )}
      >
        <span
          className={cn(
            "min-w-0 flex-1 truncate",
            selectedOption ? "text-foreground" : "text-muted"
          )}
        >
          {selectedOption?.label ?? placeholder}
        </span>

        <span className="flex shrink-0 items-center gap-1">
          {clearable && value && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="Clear selection"
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              className="rounded p-0.5 text-muted hover:bg-surface hover:text-foreground"
            >
              <X size={14} />
            </span>
          )}
          <ChevronDown
            size={16}
            className={cn(
              "text-muted transition-transform duration-150",
              isOpen && "rotate-180"
            )}
          />
        </span>
      </button>

      {isOpen && (
        <div
          className={cn(
            "absolute left-0 z-50 w-full min-w-44 overflow-hidden rounded-xl border border-border bg-surface shadow-lg",
            openUpward ? "bottom-full mb-2" : "top-full mt-2"
          )}
        >
          {searchable && (
            <div className="border-b border-border p-2">
              <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-2.5">
                <Search size={14} className="shrink-0 text-muted" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={search}
                  onChange={(e) => {
                    const nextSearch = e.target.value;
                    setSearch(nextSearch);
                    const q = nextSearch.trim().toLowerCase();
                    const firstEnabled = options
                      .filter(
                        (opt) =>
                          !q ||
                          opt.label.toLowerCase().includes(q) ||
                          opt.description?.toLowerCase().includes(q)
                      )
                      .findIndex((opt) => !opt.disabled);
                    setActiveIndex(firstEnabled);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="h-8 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
                />
              </div>
            </div>
          )}

          <div
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            className="max-h-60 overflow-y-auto p-1.5"
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => {
                const isSelected = option.value === value;
                const isActive = index === activeIndex;

                return (
                  <button
                    key={option.value}
                    ref={(el) => {
                      optionRefs.current[index] = el;
                    }}
                    id={`${listboxId}-option-${index}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={option.disabled}
                    onMouseEnter={() => {
                      if (!option.disabled) setActiveIndex(index);
                    }}
                    onClick={() => handleSelect(option)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                      option.disabled
                        ? "cursor-not-allowed opacity-40"
                        : "cursor-pointer",
                      isSelected
                        ? "bg-primary/10 font-medium text-primary"
                        : isActive
                          ? "bg-background text-foreground"
                          : "text-foreground/85 hover:bg-background"
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{option.label}</span>
                      {option.description && (
                        <span className="mt-0.5 block truncate text-xs font-normal text-muted">
                          {option.description}
                        </span>
                      )}
                    </span>

                    {isSelected && (
                      <Check
                        size={15}
                        className="shrink-0 text-brand-green"
                      />
                    )}
                  </button>
                );
              })
            ) : (
              <p className="px-3 py-4 text-center text-sm text-muted">
                {emptyMessage}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Select;
