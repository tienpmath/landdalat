import { BadRequestException, Injectable } from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { JwtService } from '@nestjs/jwt';
import { IUser } from 'src/users/users.interface';
import { RegisterUserDto } from 'src/users/dto/create-user.dto';
import { ConfigService } from '@nestjs/config';
import ms from 'ms';
import { Response } from 'express';
import { RolesService } from 'src/roles/roles.service';
import { CreateUserGoogleDto } from '../users/dto/create-user-from-google.dto';
import {
  ChangePasswordAuthDto,
  CodeAuthDto,
  CreateAuthDto,
} from './dto/create-auth.dto';


@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private rolesService: RolesService,
  ) {}
async handleGoogleLogin(dto: CreateUserGoogleDto) {
  if (!dto?.email) {
    throw new BadRequestException('Missing email from Google payload');
  }

  // chuẩn hoá payload để tạo user
const createPayload: CreateUserGoogleDto = {
  email: dto.email,
  name: dto.name,
  avatar: dto.avatar,
  googleId: dto.googleId,
  provider: 'google',
};

//user = await this.usersService.create(createPayload);

  // 1) tìm user theo email
  let user = await this.usersService.findOneByEmail(dto.email);

  // 2) nếu chưa có, tạo mới
  if (!user) {
    try {
      user = await this.usersService.create(createPayload);
      // log id cho debug
      console.log('AUTH -> created user from google:', (user as any)?._id?.toString?.() ?? user?._id);
    } catch (err) {
      // có thể xảy ra duplicate key nếu race condition (2 request cùng lúc)
      // fallback: tìm lại user nếu create lỗi duplicate
      console.warn('AUTH -> create user failed, retry findOneByEmail', err);
      user = await this.usersService.findOneByEmail(dto.email);
      if (!user) throw err; // nếu vẫn không có, rethrow
    }
  } else {
    // 3) cập nhật thông tin Google nếu đổi (chỉ cập nhật khi có khác)
    const updates: Partial<any> = {};
    if (dto.name && dto.name !== (user as any).name) updates.name = dto.name;
    if (dto.avatar && dto.avatar !== (user as any).avatar) updates.avatar = dto.avatar;

    if (Object.keys(updates).length) {
      const id = (user as any)._id?.toString ? (user as any)._id.toString() : (user as any)._id;
      user = await this.usersService.updateById(id, updates);
      console.log('AUTH -> updated existing user:', id, updates);
    }
  }

  // 4) tạo access token backend (chú ý: sub là string)
  const userIdString = (user as any)._id?.toString ? (user as any)._id.toString() : (user as any)._id;
  const access_token = this.jwtService.sign(
    { sub: userIdString, email: (user as any).email },
    { expiresIn: this.configService.get<string>('JWT_ACCESS_EXPIRE') || '15m' },
  );

  // 5) trả về user đã sanitize + access_token
  const safeUser = {
    _id: userIdString,
    name: (user as any).name,
    email: (user as any).email,
    avatar: (user as any).avatar,
    provider: (user as any).provider,
    // thêm các field công khai khác nếu cần (role, permissions...)
  };

  return { user: safeUser, access_token };
}
// async handleGoogleLogin(dto: CreateUserGoogleDto) {
//   let user = await this.usersService.findOneByEmail(dto.email);

//   if (!user) {
//     user = await this.usersService.create({
//       ...dto,
//        email: dto.email,
//   name: dto.name,
//   avatar: dto.avatar,
//   googleId: dto.googleId,
//   accountType: 'GOOGLE',
//       provider: 'google',
//     });
//   } else {
//     // cập nhật thông tin Google nếu đổi
//   await this.usersService.updateById(user._id.toString(), {
//       name: dto.name,
//       avatar: dto.avatar,
//     });
//   }

//   const access_token = this.jwtService.sign({
//     sub: user._id,
//     email: user.email,
//   });

//   return { user, access_token };
// }

async findOneByEmail(email: string) {
  return this.usersService.findOneByEmail(email);
}

  //ussername/ pass là 2 tham số thư viện passport nó ném về
  async validateUser(username: string, pass: string): Promise<any> {
    const user = await this.usersService.findOneByUsername(username);
    //console.log(user);
    if (user) {
      const isValid = this.usersService.isValidPassword(pass, user.password);
      if (isValid === true) {
        const userRole = user.role as unknown as { _id: string; name: string };
        const temp = await this.rolesService.findOne(userRole._id);

        const objUser = {
          ...user.toObject(),
          permissions: temp?.permissions ?? [],
        };

        return objUser;
      }
    }

    return null;
  }

  async login(user: IUser, response: Response) {
    const { _id, name, phone, email, role, permissions } = user;
    const payload = {
      sub: 'token login',
      iss: 'from server',
      _id,
      name,
      phone,
      email,
      role,
    };

    const refresh_token = this.createRefreshToken(payload);

    //update user with refresh token
    await this.usersService.updateUserToken(refresh_token, _id);

    //set refresh_token as cookies
    response.cookie('refresh_token', refresh_token, {
      httpOnly: true,
      maxAge: ms(this.configService.get<string>('JWT_REFRESH_EXPIRE')),
    });

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        _id,
        name,
        email,
        phone,
        role,
        permissions,
      },
    };
  }

  async register(user: RegisterUserDto) {
    let newUser = await this.usersService.register(user);

    return {
      _id: newUser?._id,
      createdAt: newUser?.createdAt,
    };
  }
  checkCode = async (data: CodeAuthDto) => {
    return await this.usersService.handleActive(data);
  };

  retryActive = async (data: string) => {
    return await this.usersService.retryActive(data);
  };
  createRefreshToken = (payload: any) => {
    const refresh_token = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_TOKEN_SECRET'),
      expiresIn:
        ms(this.configService.get<string>('JWT_REFRESH_EXPIRE')) / 1000,
    });
    return refresh_token;
  };

  processNewToken = async (refreshToken: string, response: Response) => {
    try {
      this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_TOKEN_SECRET'),
      });
      let user = await this.usersService.findUserByToken(refreshToken);
      if (user) {
        const { _id, name, email, phone, role } = user;
        const payload = {
          sub: 'token refresh',
          iss: 'from server',
          _id,
          name,
          email,
          phone,
          role,
        };

        const refresh_token = this.createRefreshToken(payload);

        //update user with refresh token
        await this.usersService.updateUserToken(refresh_token, _id.toString());

        //fetch user's role
        const userRole = user.role as unknown as { _id: string; name: string };
        const temp = await this.rolesService.findOne(userRole._id);

        //set refresh_token as cookies
        response.clearCookie('refresh_token');

        response.cookie('refresh_token', refresh_token, {
          httpOnly: true,
          maxAge: ms(this.configService.get<string>('JWT_REFRESH_EXPIRE')),
        });

        return {
          access_token: this.jwtService.sign(payload),
          user: {
            _id,
            name,
            email,
            phone,
            role,
            permissions: temp?.permissions ?? [],
          },
        };
      } else {
        throw new BadRequestException(
          `Refresh token không hợp lệ. Vui lòng login.`,
        );
      }
    } catch (error) {
      throw new BadRequestException(
        `Refresh token không hợp lệ. Vui lòng login.`,
      );
    }
  };

  logout = async (response: Response, user: IUser) => {
    await this.usersService.updateUserToken('', user._id);
    response.clearCookie('refresh_token');
    return 'ok';
  };
}
