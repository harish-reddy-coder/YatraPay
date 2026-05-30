import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PaymentService } from './payment.service';

@Controller('payments')
@UseGuards(AuthGuard('jwt'))
export class PaymentController {
  constructor(private paymentService: PaymentService) {}

  @Post('create-order/:parcelId')
  async createOrder(@Param('parcelId') parcelId: string, @Request() req) {
    return this.paymentService.createPaymentOrder(parcelId, req.user.userId);
  }

  @Post('verify')
  async verifyPayment(
    @Body() body: { parcelId: string; paymentId: string; signature: string },
  ) {
    await this.paymentService.verifyAndHoldPayment(
      body.parcelId,
      body.paymentId,
      body.signature,
    );
    return { message: 'Payment verified and held in escrow' };
  }

  @Post('withdraw')
  async withdraw(@Request() req, @Body() body: { amount: number }) {
    await this.paymentService.withdrawToBank(req.user.userId, body.amount);
    return { message: 'Withdrawal initiated successfully' };
  }

  @Get('transactions')
  async getTransactions(@Request() req) {
    return this.paymentService.getTransactionHistory(req.user.userId);
  }
}
