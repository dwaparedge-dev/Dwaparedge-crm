'use client';
/* Copied from FactoONE (Factoonemini/frontend) so both products share one look. Keep in sync rather than restyling here. */
/* eslint-disable react-hooks/exhaustive-deps */

import React, { useEffect, useCallback } from 'react';
import { Box, Tabs, Tab, Stack, Paper } from '@mui/material';

export interface DetailViewTabItem {
    label: string;
    key?: string;
    icon?: React.ReactElement;
    count?: number | string;
    badgeLabel?: string;
    badgeColor?: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
}

export interface DetailViewTabsProps {
    tabs: DetailViewTabItem[];
    activeTab: number;
    onChange: (tabIndex: number) => void;
    syncWithUrl?: boolean;
    urlParamName?: string;
    children?: React.ReactNode;
}

export const DetailViewTabs: React.FC<DetailViewTabsProps> = ({
    tabs,
    activeTab,
    onChange,
    syncWithUrl = true,
    urlParamName = 'tab',
    children
}) => {

    // Synchronize initial tab from URL on mount
    useEffect(() => {
        if (!syncWithUrl || typeof window === 'undefined') return;

        try {
            const urlParams = new URLSearchParams(window.location.search);
            const tabParam = urlParams.get(urlParamName);
            if (tabParam) {
                // Find tab index matching key or numeric index
                const matchedIndex = tabs.findIndex(
                    (t, i) => (t.key && t.key.toLowerCase() === tabParam.toLowerCase()) || String(i) === tabParam
                );
                if (matchedIndex >= 0 && matchedIndex !== activeTab) {
                    onChange(matchedIndex);
                }
            }
        } catch {
            // Safe fallback if URL search parsing fails
        }
    }, [syncWithUrl, urlParamName, tabs]);

    // Handle tab selection with optional shallow URL update
    const handleTabChange = useCallback((_e: React.SyntheticEvent, newIndex: number) => {
        onChange(newIndex);

        if (syncWithUrl && typeof window !== 'undefined') {
            try {
                const url = new URL(window.location.href);
                const tabKey = tabs[newIndex]?.key || String(newIndex);
                url.searchParams.set(urlParamName, tabKey);
                window.history.replaceState(null, '', url.toString());
            } catch {
                // Safe fallback
            }
        }
    }, [onChange, syncWithUrl, urlParamName, tabs]);

    return (
        <Paper
            elevation={0}
            sx={{
                borderRadius: '14px',
                border: '1px solid var(--fo-card-border)',
                bgcolor: 'var(--mui-palette-background-paper)',
                boxShadow: 'var(--fo-card-shadow)',
                overflow: 'hidden',
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column'
            }}
        >
            {/* Segmented Pill Tabs Bar */}
            <Box
                sx={{
                    borderBottom: '1px solid var(--fo-toolbar-border)',
                    px: { xs: 1.5, sm: 2.5 },
                    pt: 1.5,
                    pb: 1.25,
                    bgcolor: 'var(--fo-toolbar-bg)',
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    minWidth: 0,
                }}
            >
                <Box
                    sx={{
                        bgcolor: 'var(--fo-track-bg)',
                        p: '3px',
                        borderRadius: '9px',
                        display: 'inline-flex',
                        maxWidth: '100%',
                        border: '1px solid var(--fo-toolbar-border)',
                    }}
                >
                    <Tabs
                        value={activeTab}
                        onChange={handleTabChange}
                        variant="scrollable"
                        scrollButtons="auto"
                        allowScrollButtonsMobile
                        sx={{
                            minHeight: 34,
                            border: 'none !important',
                            borderBottom: 'none !important',
                            borderBlockEnd: 'none !important',
                            '& .MuiTabs-indicator': {
                                display: 'none',
                            },
                            '& .MuiTabs-flexContainer': {
                                gap: '3px',
                            },
                            '& .MuiTab-root': {
                                textTransform: 'none',
                                fontWeight: 600,
                                fontSize: '0.8rem',
                                letterSpacing: '-0.01em',
                                minHeight: 32,
                                py: 0.4,
                                px: { xs: 1.1, sm: 1.35 },
                                borderRadius: '7px',
                                color: 'var(--mui-palette-text-secondary)',
                                transition: 'all 0.16s ease-in-out',
                                '&:hover': {
                                    color: 'var(--mui-palette-text-primary)',
                                    bgcolor: 'var(--mui-palette-action-hover)',
                                },
                                '&.Mui-selected': {
                                    color: 'var(--mui-palette-primary-contrastText) !important',
                                    backgroundColor: 'var(--mui-palette-primary-main) !important',
                                    boxShadow: 'var(--mui-customShadows-xs)',
                                    fontWeight: 600,
                                    border: '1px solid var(--mui-palette-primary-main)',
                                    '& .MuiTab-iconWrapper': {
                                        color: 'var(--mui-palette-primary-contrastText) !important',
                                        opacity: 1,
                                    },
                                    '& svg': {
                                        color: 'var(--mui-palette-primary-contrastText) !important',
                                    },
                                    '& span': {
                                        color: 'var(--mui-palette-primary-contrastText) !important',
                                    }
                                },
                                '& .MuiTab-iconWrapper': {
                                    mr: 0.65,
                                    mb: '0 !important',
                                    fontSize: 16,
                                    color: 'inherit',
                                    opacity: 0.85,
                                }
                            },
                            '& .MuiTabScrollButton-root': {
                                width: 24,
                                height: 24,
                                my: 'auto',
                                mx: 0.2,
                                borderRadius: '6px',
                                color: 'var(--mui-palette-text-secondary)',
                                bgcolor: 'var(--mui-palette-background-paper)',
                                border: '1px solid var(--mui-palette-divider)',
                                transition: 'all 0.15s ease',
                                '&:hover': {
                                    bgcolor: 'var(--mui-palette-action-hover)',
                                    color: 'var(--mui-palette-primary-main)',
                                },
                                '&.Mui-disabled': {
                                    opacity: 0.15,
                                    pointerEvents: 'none',
                                }
                            }
                        }}
                    >
                        {tabs.map((tab, idx) => {
                            const isSelected = activeTab === idx;
                            const hasCount = tab.count !== undefined && tab.count !== null;
                            const hasBadge = !!tab.badgeLabel;

                            const getBadgeColors = (color?: string) => {
                                switch (color) {
                                    case 'success':
                                        return {
                                            bg: 'var(--mui-palette-success-lighterOpacity)',
                                            color: 'var(--mui-palette-success-main)',
                                            border: 'var(--mui-palette-success-main)',
                                            dot: '#10b981',
                                        };
                                    case 'warning':
                                        return {
                                            bg: 'var(--mui-palette-warning-lighterOpacity)',
                                            color: 'var(--mui-palette-warning-main)',
                                            border: 'var(--mui-palette-warning-main)',
                                            dot: '#f59e0b',
                                        };
                                    case 'error':
                                        return {
                                            bg: 'var(--mui-palette-error-lighterOpacity)',
                                            color: 'var(--mui-palette-error-main)',
                                            border: 'var(--mui-palette-error-main)',
                                            dot: '#ef4444',
                                        };
                                    case 'primary':
                                    case 'info':
                                        return {
                                            bg: 'var(--mui-palette-info-lighterOpacity)',
                                            color: 'var(--mui-palette-info-main)',
                                            border: 'var(--mui-palette-info-main)',
                                            dot: '#3A4BCA',
                                        };
                                    default:
                                        return {
                                            bg: 'var(--mui-palette-action-hover)',
                                            color: 'var(--mui-palette-text-secondary)',
                                            border: 'var(--mui-palette-divider)',
                                            dot: '#64748b',
                                        };
                                }
                            };

                            const badgeColors = getBadgeColors(tab.badgeColor);

                            return (
                                <Tab
                                    key={idx}
                                    icon={tab.icon}
                                    iconPosition="start"
                                    sx={{
                                        ...(isSelected && {
                                            color: 'var(--mui-palette-primary-contrastText) !important',
                                            backgroundColor: 'var(--mui-palette-primary-main) !important',
                                            boxShadow: 'var(--mui-customShadows-xs)',
                                            fontWeight: 600,
                                            border: '1px solid var(--mui-palette-primary-main)',
                                            '& .MuiTab-iconWrapper': {
                                                color: 'var(--mui-palette-primary-contrastText) !important',
                                                opacity: 1,
                                            },
                                            '& svg': {
                                                color: 'var(--mui-palette-primary-contrastText) !important',
                                            },
                                            '& span': {
                                                color: 'var(--mui-palette-primary-contrastText) !important',
                                            }
                                        })
                                    }}
                                    label={
                                        <Stack direction="row" spacing={0.8} sx={{ alignItems: 'center' }}>
                                            <span style={{ color: isSelected ? '#ffffff' : undefined, fontWeight: isSelected ? 750 : 600 }}>{tab.label}</span>
                                            {hasCount && (
                                                <Box
                                                    component="span"
                                                    sx={{
                                                        px: 0.7,
                                                        py: 0.1,
                                                        borderRadius: '5px',
                                                        fontSize: '0.675rem',
                                                        fontWeight: 750,
                                                        lineHeight: 1.3,
                                                        bgcolor: isSelected
                                                            ? 'rgba(255, 255, 255, 0.25)'
                                                            : 'var(--mui-palette-action-selected)',
                                                        color: isSelected ? '#ffffff' : 'var(--mui-palette-text-secondary)',
                                                        border: isSelected
                                                            ? '1px solid rgba(255, 255, 255, 0.35)'
                                                            : '1px solid var(--mui-palette-divider)',
                                                        transition: 'all 0.18s ease',
                                                    }}
                                                >
                                                    {typeof tab.count === 'number' ? tab.count.toLocaleString() : tab.count}
                                                </Box>
                                            )}
                                            {hasBadge && (
                                                <Box
                                                    component="span"
                                                    sx={{
                                                        px: 0.75,
                                                        py: 0.15,
                                                        borderRadius: '5px',
                                                        fontSize: '0.675rem',
                                                        fontWeight: 750,
                                                        lineHeight: 1.3,
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: 0.5,
                                                        bgcolor: isSelected
                                                            ? 'rgba(255, 255, 255, 0.22)'
                                                            : badgeColors.bg,
                                                        color: isSelected ? '#ffffff' : badgeColors.color,
                                                        border: isSelected
                                                            ? '1px solid rgba(255, 255, 255, 0.35)'
                                                            : `1px solid ${badgeColors.border}`,
                                                    }}
                                                >
                                                    <Box
                                                        component="span"
                                                        sx={{
                                                            width: 5,
                                                            height: 5,
                                                            borderRadius: '50%',
                                                            bgcolor: isSelected ? '#ffffff' : badgeColors.dot,
                                                            flexShrink: 0
                                                        }}
                                                    />
                                                    {tab.badgeLabel}
                                                </Box>
                                            )}
                                        </Stack>
                                    }
                                />
                            );
                        })}
                    </Tabs>
                </Box>
            </Box>

            {/* Tab Body Content (Scrollable) */}
            <Box
                sx={{
                    border: 'none !important',
                    borderTop: 'none !important',
                    borderBlockStart: 'none !important',
                    p: { xs: 2, md: 3 },
                    flex: 1,
                    minHeight: 0,
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    '&::-webkit-scrollbar': { width: '6px' },
                    '&::-webkit-scrollbar-thumb': {
                        bgcolor: 'var(--mui-palette-divider)',
                        borderRadius: '6px'
                    }
                }}
            >
                {children}
            </Box>
        </Paper>
    );
};

export const DetailTabPanel: React.FC<{ value: number; index: number; children: React.ReactNode }> = ({
    value,
    index,
    children
}) => {
    if (value !== index) return null;
    return <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>{children}</Box>;
};
