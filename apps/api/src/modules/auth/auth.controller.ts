import { Body, Controller, Post } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterHostDto } from "./dto/register-host.dto";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  register(@Body() dto: RegisterHostDto) {
    return this.authService.registerAccount(dto);
  }

  @Post("register-host")
  registerHost(@Body() dto: RegisterHostDto) {
    return this.authService.registerAccount(dto);
  }

  @Post("login")
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
}
