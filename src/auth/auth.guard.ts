import { CanActivate, ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Injectable } from "@nestjs/common";
import { IS_PUBLIC } from "./decorators.js";
import { Reflector } from "@nestjs/core";

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(
        private readonly jwtService: JwtService,
        private readonly reflector: Reflector
    ) {}


    async canActivate(context: ExecutionContext): Promise<boolean> {
        const esPublica = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
            context.getHandler(), context.getClass(),
        ])
        if (esPublica) return true;

        const request = context.switchToHttp().getRequest();
        const[tipo, token] = request.headers.authorization?.split(' ') ?? [];
        if(tipo !== 'Bearer' || !token ){
            throw new UnauthorizedException('Token no proporcionado');
        }

        try{
            request.usuario = await this.jwtService.verifyAsync(token);
        } catch {
            throw new UnauthorizedException('Token inválido o expirado');
        }
        return true;
    }
}