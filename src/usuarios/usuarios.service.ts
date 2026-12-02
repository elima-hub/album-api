import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Usuario } from '../fotos/entities/usuario.entity.js';
import { Repository } from 'typeorm';

@Injectable()
export class UsuariosService {
    constructor(@InjectRepository(Usuario)
        private readonly usuariosRepo: Repository<Usuario>) {}

    findByEmailConPassword(email: string){
        return this.usuariosRepo.findOne({
            where: {email},
            select: {id: true, nombre: true, email: true, rol: true, password: true},
        });
    }

    findBy(id: number){
        return this.usuariosRepo.findOneBy({ id })
    }

    async create(datos: Pick<Usuario, 'nombre' | 'email' | 'password'>){
        const usuario = await this.usuariosRepo.save(this.usuariosRepo.create(datos));
        const { password,...sinPassword} = usuario;
        return sinPassword;
    }

}
