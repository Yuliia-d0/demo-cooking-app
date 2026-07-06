import type { Request as ExRequest } from 'express';
import { Body, Controller, Post, Request, Route, Security, Tags } from 'tsoa';
import { currentUser } from '../auth';
import type { ClaimRequest, ClaimResult } from '../models/dto';
import { claimAnonymous } from '../services/account.service';

@Route('me')
@Tags('Account')
export class AccountController extends Controller {
  /** Merge a guest account's recipes, photos, comments, and bookmarks into the signed-in user. */
  @Security('jwt')
  @Post('claim')
  public async claim(
    @Body() body: ClaimRequest,
    @Request() req: ExRequest,
  ): Promise<ClaimResult> {
    return claimAnonymous(currentUser(req).id, body.anonToken);
  }
}
