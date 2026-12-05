import {Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, HttpCode, Post, Query, HttpStatus} from '@nestjs/common';
import { FotosService } from './fotos.service.js';
import { QueryFotosDto } from './dto/query-fotos.dto.js';
import { CreateFotoDto } from './dto/create-foto.dto.js';
import { UpdateFotoDto } from './dto/update-foto.dto.js';
import { Public, Roles, UsuarioActual } from '../auth/decorators.js';
import { Rol } from './entities/usuario.entity.js';
import type { UsuarioToken } from '../auth/decorators.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('fotos')
@ApiBearerAuth()
@Controller('fotos')
export class FotosController {
    constructor(
        private readonly fotosService: FotosService,
    ) {}

    @Public()
    @Get()
    findAll(@Query() filtro: QueryFotosDto) {
        return this.fotosService.findAll(filtro);
    }

    @Public()
    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id:number) {
        return this.fotosService.findOne(id);
    }

    @Post()
    create (@Body() dto: CreateFotoDto, @UsuarioActual() usuario: UsuarioToken){
        return this.fotosService.create(dto, usuario.sub);
    }

    @Patch(':id')
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateFotoDto, @UsuarioActual() usuario: UsuarioToken){
        return this.fotosService.update(id, dto, usuario);
    }

    @Roles(Rol.ADMIN)
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.fotosService.remove(id);
    }
}
