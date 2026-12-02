import { CanActivate, ExecutionContext, ForbiddenException, UnauthorizedException } from "@nestjs/common";
import { Injectable } from "@nestjs/common";
import { ROLES } from "./decorators.js";
import { Reflector } from "@nestjs/core";
import { Rol } from "../fotos/entities/usuario.entity.js";


@Injectable()
export class RolesGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector
    ) {}

    canActivate(context: ExecutionContext): boolean {
        const roles = this.reflector.getAllAndOverride<Rol[]>(ROLES, [
            context.getHandler(), context.getClass(),
        ]);
        if (!roles) return true;

        const { usuario } = context.switchToHttp().getRequest();
        if (!roles.includes(usuario?.rol)) {
            throw new ForbiddenException('No tienes permiso para esta acción');
        }
        return true;
    }
}