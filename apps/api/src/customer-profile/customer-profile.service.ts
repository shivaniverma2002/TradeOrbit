import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AppException } from '../common/errors/app.exception';
import { ErrorCode } from '../common/errors/error-codes';
import { PrismaService } from '../prisma/prisma.service';
import {
  CustomerConsentRecordDto,
  CustomerProfileDto,
  CustomerProfileResponseDto
} from './dto/customer-profile-response.dto';

/**
 * Selects only the approved User fields that may be returned by the read-only
 * customer profile endpoint. Sensitive fields such as password hashes, MFA
 * secrets, recovery codes, session data, and internal authorization data are
 * intentionally excluded to reduce accidental exposure.
 */
const CUSTOMER_PROFILE_SELECT = {
  id: true,
  email: true,
  phone: true,
  firstName: true,
  lastName: true,
  status: true,
  emailVerifiedAt: true,
  phoneVerifiedAt: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.UserSelect;

/**
 * Selects only the approved ConsentRecord fields that may be returned to the
 * authenticated customer. This keeps the response limited to existing consent
 * records and avoids exposing unrelated internal columns if they are added later.
 */
const CUSTOMER_CONSENT_SELECT = {
  id: true,
  purpose: true,
  channel: true,
  status: true,
  source: true,
  recordedAt: true,
  withdrawnAt: true
} satisfies Prisma.ConsentRecordSelect;

@Injectable()
export class CustomerProfileService {
  /**
   * Creates the customer profile service with its database dependency.
   *
   * Important input:
   * - prisma: PrismaService used to read existing User and ConsentRecord rows.
   *
   * Step by step:
   * 1. NestJS injects the shared PrismaService instance.
   * 2. The service stores it for later read-only profile queries.
   *
   * Expected output:
   * - A ready-to-use CustomerProfileService instance.
   *
   * Errors/limitations/side effects:
   * - No database query runs here; failures happen in query methods instead.
   */
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Returns the authenticated customer's own profile and consent records.
   *
   * Important input:
   * - userId: The authenticated user ID resolved by server-side session auth.
   *   This value must come from trusted auth context, never from request body/query.
   *
   * Step by step:
   * 1. Query the User table for a non-deleted user matching the authenticated ID.
   * 2. Request only approved profile fields through CUSTOMER_PROFILE_SELECT.
   * 3. If no matching user exists, throw a NOT_FOUND application error.
   * 4. Query ConsentRecord rows belonging to the same authenticated user.
   * 5. Request only approved consent fields and order newest records first.
   * 6. Map database rows into DTO objects and return the read-only response.
   *
   * Expected output:
   * - An object containing `profile` and `consents` for the authenticated customer.
   *
   * Errors/limitations/side effects:
   * - Throws AppException(NOT_FOUND) when the authenticated user row is missing/deleted.
   * - Performs two read queries; no writes, no schema changes, no audit side effects.
   * - Returns only data owned by the authenticated user ID to prevent data leakage.
   */
  async getMyProfile(userId: string): Promise<CustomerProfileResponseDto> {
    // Read the profile using the trusted session user ID and an explicit safe field list.
    const user = await this.prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: CUSTOMER_PROFILE_SELECT
    });
    if (!user) {
      // Use the standard application error so the global filter returns the normal envelope.
      throw new AppException(404, ErrorCode.NOT_FOUND, 'Profile not found.');
    }

    // Read consent records owned by the same user; ownership is enforced by the where clause.
    const consents = await this.prisma.consentRecord.findMany({
      where: { userId },
      select: CUSTOMER_CONSENT_SELECT,
      orderBy: { recordedAt: 'desc' }
    });

    // Convert Prisma results into explicit DTO shapes before returning to the controller.
    return {
      profile: this.toProfileDto(user),
      consents: consents.map(
        /**
         * Maps each consent row through the DTO mapper.
         *
         * Important input:
         * - consent: One Prisma consent row selected by CUSTOMER_CONSENT_SELECT.
         *
         * Step by step:
         * 1. Receive a single consent row from the map iteration.
         * 2. Convert it to the approved consent DTO.
         *
         * Expected output:
         * - A CustomerConsentRecordDto for the current row.
         *
         * Errors/limitations/side effects:
         * - Pure mapping callback; no database or state side effects.
         */
        (consent) => this.toConsentDto(consent)
      )
    };
  }

  /**
   * Maps a Prisma User row into the approved customer profile DTO.
   *
   * Important input:
   * - user: A User record selected with CUSTOMER_PROFILE_SELECT.
   *
   * Step by step:
   * 1. Read each approved field from the Prisma result.
   * 2. Copy values into a plain DTO object with the response contract shape.
   * 3. Return the DTO to the caller.
   *
   * Expected output:
   * - A CustomerProfileDto containing only approved profile fields.
   *
   * Errors/limitations/side effects:
   * - Pure mapping function; it does not query the database or mutate state.
   * - Assumes the input came from CUSTOMER_PROFILE_SELECT so sensitive fields are absent.
   */
  private toProfileDto(user: Prisma.UserGetPayload<{ select: typeof CUSTOMER_PROFILE_SELECT }>): CustomerProfileDto {
    // Build a plain response object so only approved fields leave the service.
    return {
      id: user.id,
      email: user.email,
      phone: user.phone,
      firstName: user.firstName,
      lastName: user.lastName,
      status: user.status,
      emailVerifiedAt: user.emailVerifiedAt,
      phoneVerifiedAt: user.phoneVerifiedAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }

  /**
   * Maps a Prisma ConsentRecord row into the approved consent DTO.
   *
   * Important input:
   * - consent: A ConsentRecord selected with CUSTOMER_CONSENT_SELECT.
   *
   * Step by step:
   * 1. Read each approved consent field from the Prisma result.
   * 2. Copy values into a plain DTO object.
   * 3. Return the DTO for inclusion in the profile response.
   *
   * Expected output:
   * - A CustomerConsentRecordDto containing only approved consent fields.
   *
   * Errors/limitations/side effects:
   * - Pure mapping function; no database access and no side effects.
   * - Does not change consent data; this endpoint is read-only by contract.
   */
  private toConsentDto(
    consent: Prisma.ConsentRecordGetPayload<{ select: typeof CUSTOMER_CONSENT_SELECT }>
  ): CustomerConsentRecordDto {
    // Return only existing consent fields that are approved for customer profile reads.
    return {
      id: consent.id,
      purpose: consent.purpose,
      channel: consent.channel,
      status: consent.status,
      source: consent.source,
      recordedAt: consent.recordedAt,
      withdrawnAt: consent.withdrawnAt
    };
  }
}
