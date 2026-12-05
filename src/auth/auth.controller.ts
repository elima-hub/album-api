import { Controller, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { Public } from './decorators.js';
import { Post, Body, HttpCode, Get, Req } from '@nestjs/common';
import { RegistroDto } from './dto/registro.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly usuariosServcie: UsuariosService
    ) {}

    @Public()
    @Post('registro')
    registro(@Body() dto: RegistroDto) {
        return this.authService.registro(dto);
    } 

    @Public()
    @Post('login')
    @HttpCode(HttpStatus.OK)
    login(@Body() dto: LoginDto){
        return this.authService.login(dto)
    }

    @ApiBearerAuth()
    @Get('perfil')
    perfil(@Req() req: { usuario: {sub: number}}) {
        return this.usuariosServcie.findBy(req.usuario.sub);
    }
}