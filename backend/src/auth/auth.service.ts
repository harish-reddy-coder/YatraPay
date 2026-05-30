import { Injectable, UnauthorizedException, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User, UserRole, KYCStatus } from '../entities';
import { RegisterDto, LoginDto } from './dto';

export { RegisterDto, LoginDto };

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    this.logger.log(`Registration attempt for email: ${registerDto.email}`);
    
    // Validate password is provided
    if (!registerDto.password || registerDto.password.trim() === '') {
      this.logger.error('Password is missing or empty');
      throw new BadRequestException('Password is required');
    }

    const existingUser = await this.userRepository.findOne({
      where: [
        { email: registerDto.email },
        { phone: registerDto.phone },
      ],
    });

    if (existingUser) {
      throw new UnauthorizedException('User already exists');
    }

    this.logger.log('Hashing password...');
    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    this.logger.log('Password hashed successfully');

    const user = this.userRepository.create({
      ...registerDto,
      password: hashedPassword,
      role: registerDto.role || UserRole.BOTH,
      kycStatus: KYCStatus.PENDING,
      trustScore: 5.0, // Default trust score for new users
    });

    await this.userRepository.save(user);

    const { password, ...result } = user;
    const token = this.generateToken(user);

    return {
      user: result,
      access_token: token,
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.userRepository.findOne({
      where: { email: loginDto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { password, ...result } = user;
    const token = this.generateToken(user);

    return {
      user: result,
      access_token: token,
    };
  }

  private generateToken(user: User): string {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return this.jwtService.sign(payload);
  }

  async validateUser(userId: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { id: userId } });
  }
}
