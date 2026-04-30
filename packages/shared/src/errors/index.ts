const DOMAIN_ERROR_CONFIG = {
  auth_required: {
    statusCode: 401,
    defaultMessage: 'Authentication is required to access this resource',
  },
  auth_membership_required: {
    statusCode: 403,
    defaultMessage: 'Authenticated user does not belong to any tenant',
  },
  authz_forbidden: {
    statusCode: 403,
    defaultMessage: 'User role is not allowed to perform this action',
  },
  validation_error: {
    statusCode: 400,
    defaultMessage: 'Input data did not pass validation',
  },
  not_found: {
    statusCode: 404,
    defaultMessage: 'Requested resource was not found',
  },
  rate_limited: {
    statusCode: 429,
    defaultMessage: 'Too many requests for this operation',
  },
  internal_error: {
    statusCode: 500,
    defaultMessage: 'Internal server error',
  },
} as const;

export type DomainErrorCode = keyof typeof DOMAIN_ERROR_CONFIG;

export interface DomainErrorInput<TCode extends DomainErrorCode = DomainErrorCode> {
  code: TCode;
  message?: string;
  statusCode?: number;
  details?: Record<string, unknown>;
}

export interface SerializedDomainError<TCode extends DomainErrorCode = DomainErrorCode> {
  code: TCode;
  message: string;
  statusCode: number;
  details?: Record<string, unknown>;
}

export class DomainError<TCode extends DomainErrorCode = DomainErrorCode> extends Error {
  readonly code: TCode;
  readonly statusCode: number;
  readonly details: Readonly<Record<string, unknown>> | undefined;

  constructor(input: DomainErrorInput<TCode>) {
    const config = DOMAIN_ERROR_CONFIG[input.code];

    super(input.message ?? config.defaultMessage);
    this.name = 'DomainError';
    this.code = input.code;
    this.statusCode = input.statusCode ?? config.statusCode;
    this.details = input.details ? Object.freeze({ ...input.details }) : undefined;
  }

  toJSON(): SerializedDomainError<TCode> {
    return {
      code: this.code,
      message: this.message,
      statusCode: this.statusCode,
      ...(this.details ? { details: { ...this.details } } : {}),
    };
  }
}

export function isDomainError(error: unknown): error is DomainError {
  return error instanceof DomainError;
}

export function createDomainError<TCode extends DomainErrorCode>(
  input: DomainErrorInput<TCode>,
): DomainError<TCode> {
  return new DomainError(input);
}

export function serializeDomainError(error: DomainError): SerializedDomainError<DomainErrorCode> {
  return error.toJSON();
}

export function toDomainError(error: unknown): DomainError {
  if (isDomainError(error)) {
    return error;
  }

  if (error instanceof Error) {
    return new DomainError({
      code: 'internal_error',
      message: error.message,
      details: {
        original_name: error.name,
      },
    });
  }

  return new DomainError({
    code: 'internal_error',
    details: {
      original_error: String(error),
    },
  });
}
