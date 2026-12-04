import { Foto } from './entities/foto.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import {Between, ILike, Repository, In} from 'typeorm';
import { CreateFotoDto } from './dto/create-foto.dto.js';
import { Etiqueta } from './entities/etiqueta.entity.js';
import { UpdateFotoDto } from './dto/update-foto.dto.js';
import { QueryFotosDto } from './dto/query-fotos.dto.js';
import { Injectable, NotFoundException, Patch, ForbiddenException} from '@nestjs/common';
import { Rol } from './entities/usuario.entity.js';
import type { UsuarioToken } from '../auth/decorators.js';

@Injectable()
export class FotosService {
    constructor(
        @InjectRepository(Foto)
        private readonly fotosRepo: Repository<Foto>,
        @InjectRepository(Etiqueta)
        private readonly etiquetasRepo: Repository<Etiqueta>
    ){}


async findAll({ min, max, q, page, limit } : QueryFotosDto){
    const [data, total] = await this.fotosRepo.findAndCount({
        where: {calificacion: Between(min, max),...(q && { titulo: ILike(`%${q}%`)}),},
        relations: {album: true, etiquetas:true, autor: true},
        order: { id:'ASC'},
        skip: (page - 1) * limit,
        take: limit,
    });
    return { data, total, page, limit};
}


async findOne(id: number): Promise<Foto> {
    const foto = await this.fotosRepo.findOne({
        where: {id},
        relations: {album: true, etiquetas:true},    
});
    if(!foto) throw new NotFoundException (`Foto ${id} no encontrada`);
    return foto;
}

async create({albumId, etiquetas,...datos}: CreateFotoDto, autorId: number){
    const foto = this.fotosRepo.create({
        ...datos,
        album: albumId ? { id: albumId } : null,
        autor: { id: autorId },
        etiquetas: await this.buscarOCrearEtiquetas(etiquetas),
        });
        const guardada = await this.fotosRepo.save(foto);
        return this.findOne(guardada.id);
}

private async buscarOCrearEtiquetas(textos: string[] = []){
    const limpios = [...new Set(textos.map((t) => t.trim().toLowerCase()))];
    const existentes = await this.etiquetasRepo.findBy({ texto: In(limpios)});
    const nuevas = limpios
        .filter((t) => !existentes.some((e) => e.texto === t))
        .map((texto) => this.etiquetasRepo.create({texto}));
    return [...existentes,...(await this.etiquetasRepo.save(nuevas))];
}

async update(id: number, {albumId, etiquetas,...datos}: UpdateFotoDto, usuario: UsuarioToken){
    const foto = await this.findOne(id);
    if (foto.autor?.id !== usuario.sub && usuario.rol !== Rol.ADMIN) {
        throw new ForbiddenException('Solo el autor o un admin puede editar esta foto');
    }
    Object.assign(foto, datos);
    if (albumId !== undefined) {
        foto.album = { id: albumId } as Foto['album'];
    }
    if (etiquetas) {
        foto.etiquetas = await this.buscarOCrearEtiquetas(etiquetas);
    }
    await this.fotosRepo.save(foto);
    return this.findOne(id);
}

async remove(id: number): Promise<void> {
    const foto = await this.findOne(id);
    await this.fotosRepo.remove(foto);
}

}

