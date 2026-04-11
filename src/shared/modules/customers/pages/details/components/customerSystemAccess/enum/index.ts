// ============================================
// Enums
// ============================================

export enum SystemAccessPriority {
    Low = 0,    // پایین
    Medium = 1, // متوسط
    High = 2,   // بالا
}

export enum SystemAccessType {
    // Unknown = 0,
    Anydesk = 1,
    Dorsandesk = 2,
    Server = 3,
    Other = 4, // سایر
}

// ============================================
// Helper Functions
// ============================================

export const getPriorityLabel = (priority: SystemAccessPriority): string => {
    switch (priority) {
        case SystemAccessPriority.Low:
            return "پایین";
        case SystemAccessPriority.Medium:
            return "متوسط";
        case SystemAccessPriority.High:
            return "بالا";
        // default:
        // return "نامشخص";
    }
};

export const getTypeLabel = (type: SystemAccessType): string => {
    switch (type) {
        case SystemAccessType.Anydesk:
            return "Anydesk";
        case SystemAccessType.Dorsandesk:
            return "Dorsandesk";
        case SystemAccessType.Server:
            return "سرور";
        case SystemAccessType.Other:
            return "سایر";
        // case SystemAccessType.Unknown:
        default:
            return "نامشخص";
    }
};