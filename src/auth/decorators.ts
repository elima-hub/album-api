import { Rol } from "../fotos/entities/usuario.entity.js";
import { SetMetadata, createParamDecorator, ExecutionContext } from "@nestjs/common";

export const IS_PUBLIC = 'isPublic';
export const ROLES = 'roles';
export const Public = () => SetMetadata(IS_PUBLIC, true);
export const Roles = (...roles: Rol[]) => SetMetadata(ROLES, roles);

export interface UsuarioToken {
    sub: number;
    email: string;
    rol: Rol;
}

export const UsuarioActual = createParamDecorator(
    (_data: unknown, context: ExecutionContext): UsuarioToken =>
        context.switchToHttp().getRequest().usuario,
);