"use client";

import { motion, AnimatePresence } from "motion/react";
import * as React from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

export interface NavbarMenuLink {
  label: string;
  href: string;
  icon?: React.ReactNode;
  external?: boolean;
  description?: string;
  backgroundImage?: string;
  rowSpan?: number;
}

export interface NavbarMenuSection {
  id: string;
  links: NavbarMenuLink[];
  gridLayout?: string;
}

export interface NavbarMenuProps {
  activeMenu: string;
  sections: NavbarMenuSection[];
  onClose?: () => void;
}

export interface NavbarWithMenuProps {
  sections: NavbarMenuSection[];
  navItems?: Array<
    | { type: "link"; label: string; href: string }
    | { type: "dropdown"; label: string; menu: string }
  >;
  logo?: React.ReactNode;
  cta?: React.ReactNode;
}

/* ---------- Desktop ListItem ---------- */

const ListItem = React.forwardRef<
  HTMLAnchorElement,
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    title: string;
    children?: React.ReactNode;
    href: string;
    external?: boolean;
    icon?: React.ReactNode;
    backgroundImage?: string;
    rowSpan?: number;
  }
>(
  (
    {
      className,
      title,
      children,
      href,
      external,
      icon,
      backgroundImage,
      rowSpan,
      ...props
    },
    ref
  ) => {
    return (
      <li className={cn("list-none", rowSpan === 2 && "row-span-2")}>
        <a
          ref={ref}
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          className={cn(
            "group relative flex h-full min-h-20 w-full flex-col justify-center overflow-hidden rounded-2xl bg-zinc-800/30 p-4 leading-none no-underline outline-none transition-all duration-200 select-none hover:bg-zinc-700/50 hover:text-white focus:bg-zinc-700/50 focus:text-white border border-zinc-700/50 hover:border-zinc-600/80",
            className
          )}
          {...props}
        >
          {backgroundImage && (
            <>
              <img
                src={backgroundImage}
                alt={title}
                className="absolute inset-0 z-0 h-full w-full object-cover transition-all duration-300 group-hover:brightness-75"
              />
              <div className="absolute inset-0 z-1 bg-linear-to-t from-black/95 via-black/60 to-black/30" />
            </>
          )}
          <div
            className={cn(
              "flex items-start gap-3",
              backgroundImage && "relative z-2 mt-auto"
            )}
          >
            {icon && (
              <span
                className={cn(
                  "relative flex min-h-10 min-w-10 items-center justify-center rounded-xl p-2 text-indigo-400 transition-all duration-200 group-hover:text-indigo-300 group-hover:scale-110",
                  backgroundImage
                    ? "bg-white/10 backdrop-blur group-hover:bg-white/15"
                    : "bg-zinc-800 group-hover:bg-zinc-700"
                )}
              >
                {icon}
              </span>
            )}
            <div className="flex h-full flex-col justify-start gap-1.5 leading-none text-white">
              <span className="font-semibold text-sm sm:text-base">{title}</span>

              {children && (
                <p
                  className={cn(
                    "line-clamp-2 text-xs sm:text-sm leading-snug font-normal text-gray-400",
                    backgroundImage && "relative z-2 text-gray-300"
                  )}
                >
                  {children}
                </p>
              )}
            </div>
          </div>
        </a>
      </li>
    );
  }
);

ListItem.displayName = "ListItem";

/* ---------- Desktop Dropdown Menu ---------- */

export function NavbarMenu({ activeMenu, sections }: NavbarMenuProps) {
  const activeSection = sections.find((section) => section.id === activeMenu);

  if (!activeSection) return null;

  const gridLayout =
    activeSection.gridLayout || "grid w-full grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4";

  return (
    <motion.div
      initial={{ scaleY: 0.95, opacity: 0 }}
      animate={{ scaleY: 1, opacity: 1 }}
      exit={{ scaleY: 0.95, opacity: 0 }}
      transition={{
        duration: 0.2,
        ease: [0.19, 1, 0.15, 1.01],
      }}
      className={cn(
        "absolute top-full left-0 z-40 w-full origin-top overflow-hidden rounded-b-3xl border border-zinc-700/80 border-t-0 bg-linear-to-b from-zinc-900 to-zinc-900/95 backdrop-blur-2xl outline-none shadow-2xl shadow-black/50"
      )}
    >
      <div className="p-4 sm:p-6">
        <ul className={gridLayout}>
          {activeSection.links.map((link) => (
            <ListItem
              key={link.href}
              href={link.href}
              title={link.label}
              external={link.external}
              icon={link.icon}
              backgroundImage={link.backgroundImage}
              rowSpan={link.rowSpan}
            >
              {link.description}
            </ListItem>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

/* ---------- Mobile Menu Components ---------- */

type AnyNavItem =
  | { type: "link"; label: string; href: string }
  | { type: "dropdown"; label: string; menu: string };

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  items: AnyNavItem[];
  sections: NavbarMenuSection[];
}

const MobileDropdown = ({
  item,
  sections,
  onClose,
}: {
  item: Extract<AnyNavItem, { type: "dropdown" }>;
  sections: NavbarMenuSection[];
  onClose: () => void;
}) => {
  const [open, setOpen] = React.useState(false);
  const section = sections.find((s) => s.id === item.menu);

  return (
    <div>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center justify-between w-full text-gray-200 hover:text-white text-base font-medium py-4 px-4 rounded-xl hover:bg-zinc-800/70 transition-colors min-h-11"
      >
        <span>{item.label}</span>
        <ChevronDown
          className={cn("h-5 w-5 transition-transform duration-200 shrink-0", open && "rotate-180")}
        />
      </button>

      <AnimatePresence>
        {open && section && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pl-4 pr-2 pb-2 space-y-1">
              {section.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={onClose}
                  className="text-gray-400 hover:text-white text-sm py-3 px-3 rounded-lg hover:bg-zinc-800/60 transition-colors min-h-11 flex items-center"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MobileMenu = ({ isOpen, onClose, items, sections }: MobileMenuProps) => {
  const [mounted, setMounted] = React.useState(false);

  // Prevent body scroll when menu is open
  React.useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = 'var(--removed-body-scroll-bar-size, 0px)';
    } else {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
  }, [isOpen]);

  if (!mounted) return null;

  const menuContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            className="fixed inset-0 z-9998 bg-black/50 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{ pointerEvents: 'auto' }}
          />

          {/* Panel */}
          <motion.div
            className="fixed inset-y-0 right-0 z-9999 w-full max-w-sm bg-zinc-950/98 border-l border-zinc-800/80 shadow-2xl shadow-black/60 lg:hidden overflow-y-auto overscroll-contain"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.25, ease: "easeInOut" }}
            style={{ pointerEvents: 'auto' }}
          >
            <div className="flex h-16 sm:h-20 items-center justify-between px-4 sm:px-6 border-b border-zinc-800/80 sticky top-0 bg-zinc-950/98 backdrop-blur-sm z-10">
              <span className="text-base sm:text-lg font-semibold text-white">
                Menu
              </span>
              <button
                onClick={onClose}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-zinc-700/70 bg-zinc-900/80 text-gray-100 hover:bg-zinc-800 transition-colors active:scale-95"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col gap-2 p-4 sm:p-6">
              {items.map((item) =>
                item.type === "link" ? (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className="block text-gray-200 hover:text-white text-base font-medium py-4 px-4 rounded-xl hover:bg-zinc-800/70 transition-colors min-h-11 items-center"
                  >
                    {item.label}
                  </a>
                ) : (
                  <MobileDropdown
                    key={item.menu}
                    item={item}
                    sections={sections}
                    onClose={onClose}
                  />
                )
              )}

              {/* Mobile CTA */}
              <a
                href="#"
                onClick={onClose}
                className="mt-4 sm:mt-6 bg-linear-to-r from-indigo-600 to-blue-600 text-white px-6 py-3.5 rounded-2xl font-semibold text-base text-center shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 active:scale-95 transition-all duration-300 min-h-11 flex items-center justify-center"
              >
                Log In
              </a>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return createPortal(menuContent, document.body);
};

/* ---------- Main Navbar With Desktop + Mobile ---------- */

export function NavbarWithMenu({
  sections,
  navItems,
  logo,
  cta,
}: NavbarWithMenuProps) {
  const [activeDropdown, setActiveDropdown] = React.useState<string | null>(
    null
  );
  const [hoveredItem, setHoveredItem] = React.useState<string | null>(null);
  const [selectedItem, setSelectedItem] =
    React.useState<string | null>("product");
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const defaultNavItems = [
    { type: "dropdown", label: "Product", menu: "product" },
    { type: "dropdown", label: "Resources", menu: "resources" },
    { type: "dropdown", label: "Socials", menu: "socials" },
  ] as const;

  const items: AnyNavItem[] = (navItems || defaultNavItems) as AnyNavItem[];

  const handleNavbarMouseLeave = () => {
    setActiveDropdown(null);
    setHoveredItem(null);
  };

  const handleMouseEnter = (menu: string) => {
    setActiveDropdown(menu);
    setHoveredItem(menu);
  };

  const handleItemClick = (itemKey: string) => {
    setSelectedItem(itemKey);
  };

  // Close mobile menu on escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [mobileOpen]);

  return (
    <>
      <div
        data-aos="fade-down"
        data-aos-duration="800"
        data-aos-delay="0"
        data-aos-once="true"
        className="sticky top-0 z-50 w-full bg-transparent flex items-center justify-center backdrop-blur-xl border-b border-zinc-800/80 shadow-lg shadow-black/10"
        style={{ boxSizing: 'border-box' }}
      >
        <div
          className="relative mx-auto w-full max-w-6xl px-4 sm:px-6 py-2 sm:py-3"
          onMouseLeave={handleNavbarMouseLeave}
        >
          <div
            className={cn(
              "navbar_content flex h-14 sm:h-16 w-full items-center justify-between border border-zinc-700/80 px-3 sm:px-4 lg:px-6 transition-all duration-300 backdrop-blur-xl shadow-lg shadow-black/20",
              activeDropdown
                ? "rounded-t-2xl sm:rounded-t-3xl border-b-0 bg-zinc-900/95"
                : "rounded-2xl sm:rounded-3xl bg-zinc-900/80"
            )}
          >
            {/* Logo */}
            <div className="flex items-center gap-2 px-1 shrink-0">
              {logo || (
                <img
                  src="/logo.png"
                  alt="Logo"
                  width={32}
                  height={32}
                  className="object-contain brightness-110 sm:w-[35px] sm:h-[35px]"
                />
              )}
            </div>

            {/* Desktop Nav Items */}
            <nav className="hidden lg:flex items-center gap-1 rounded-lg px-2 py-1">
              {items.map((item) =>
                item.type === "link" ? (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => handleItemClick(item.label.toLowerCase())}
                    className={cn(
                      "relative flex h-11 cursor-pointer items-center rounded-2xl px-5 py-2.5 text-sm font-medium transition-all duration-200 no-underline whitespace-nowrap",
                      hoveredItem === item.label.toLowerCase()
                        ? "text-white bg-zinc-800/60"
                        : "text-gray-300 hover:text-white hover:bg-zinc-800/40"
                    )}
                    onMouseEnter={() => {
                      setHoveredItem(item.label.toLowerCase());
                      setActiveDropdown(null);
                    }}
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      {selectedItem === item.label.toLowerCase() && (
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
                      )}
                      {item.label}
                    </span>
                  </a>
                ) : (
                  <button
                    key={item.menu}
                    onClick={() => handleItemClick(item.menu)}
                    className={cn(
                      "relative flex h-11 cursor-pointer items-center rounded-2xl px-5 py-2.5 text-sm font-medium capitalize transition-all duration-200 whitespace-nowrap",
                      hoveredItem === item.menu
                        ? "text-white bg-zinc-800/60"
                        : "text-gray-300 hover:text-white hover:bg-zinc-800/40"
                    )}
                    onMouseEnter={() => handleMouseEnter(item.menu)}
                  >
                    <div className="relative z-10 flex items-center gap-2">
                      {selectedItem === item.menu && (
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
                      )}
                      <span>
                        {item.label}
                      </span>
                      <ChevronDown
                        height={16}
                        width={16}
                        className={cn(
                          "transition-transform duration-200",
                          hoveredItem === item.menu && "rotate-180"
                        )}
                      />
                    </div>
                  </button>
                )
              )}
            </nav>

            {/* Desktop CTA */}
            <div className="hidden lg:block shrink-0">
              {cta || (
                <a
                  href="#"
                  className="inline-block bg-linear-to-r from-indigo-600 to-blue-600 text-white px-6 py-2.5 rounded-2xl font-semibold text-sm shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/50 hover:brightness-110 hover:-translate-y-0.5 hover:scale-105 transition-all duration-300 ease-out whitespace-nowrap"
                >
                  Log In
                </a>
              )}
            </div>

            {/* Mobile Hamburger Button */}
            <button
              className="flex lg:hidden items-center justify-center h-10 w-10 sm:h-11 sm:w-11 rounded-xl border border-zinc-700/80 bg-zinc-900/80 text-gray-100 hover:bg-zinc-800 transition-colors active:scale-95 shrink-0"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>

          {/* Desktop Dropdown Menu */}
          <AnimatePresence>
            {activeDropdown && (
              <NavbarMenu
                activeMenu={activeDropdown}
                sections={sections}
                onClose={() => setActiveDropdown(null)}
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile Slide-out Menu - Rendered via Portal */}
      <MobileMenu
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        items={items}
        sections={sections}
      />
    </>
  );
}
