export declare enum Role {
    SUPER_ADMIN = "SUPER_ADMIN",
    ADMIN = "ADMIN",
    USER = "USER"
}
export declare const RoleHierarchy: {
    [key in Role]: number;
};
