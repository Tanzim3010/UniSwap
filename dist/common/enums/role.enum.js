"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoleHierarchy = exports.Role = void 0;
var Role;
(function (Role) {
    Role["SUPER_ADMIN"] = "SUPER_ADMIN";
    Role["ADMIN"] = "ADMIN";
    Role["USER"] = "USER";
})(Role || (exports.Role = Role = {}));
exports.RoleHierarchy = {
    [Role.SUPER_ADMIN]: 8,
    [Role.ADMIN]: 7,
    [Role.USER]: 1,
};
//# sourceMappingURL=role.enum.js.map