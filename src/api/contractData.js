// Auto-generated from contracts/openapi.yml by scripts/generate-contract.mjs
export default {
  "title": "Hamsadeh Backend API",
  "version": "2.0.0 (Go Native)",
  "basePath": "/api/v1",
  "roles": [
    "manager",
    "owner",
    "resident",
    "super_admin"
  ],
  "tags": [
    "Access",
    "Accounts",
    "Admin",
    "Amenities & bookings",
    "Apartments",
    "Assets",
    "Auth",
    "Bills",
    "Building life",
    "Charge policies",
    "Charges",
    "Expenses",
    "Finance settings",
    "Funds",
    "Health",
    "Incomes & ledger",
    "Maintenance",
    "Manager dashboard",
    "Messenger",
    "Notifications",
    "Organisation",
    "Owner dashboard",
    "Polls",
    "Reports",
    "Resident dashboard",
    "Rules",
    "Search",
    "Settlements",
    "Units",
    "Users",
    "Wallet"
  ],
  "totalOperations": 277,
  "operations": {
    "getaccounts": {
      "id": "getaccounts",
      "method": "GET",
      "path": "/accounts/",
      "tag": "Accounts",
      "summary": "List my accounts and contexts",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getaccounts_context": {
      "id": "getaccounts_context",
      "method": "GET",
      "path": "/accounts/context/",
      "tag": "Accounts",
      "summary": "Get the current account context",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postaccounts_context_switch": {
      "id": "postaccounts_context_switch",
      "method": "POST",
      "path": "/accounts/context/switch/",
      "tag": "Accounts",
      "summary": "Switch the active account context",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "role": {
              "type": "string"
            },
            "apartment_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [
            "role"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "contextSwitch"
      },
      "ws": false
    },
    "postaccounts_dashboard": {
      "id": "postaccounts_dashboard",
      "method": "POST",
      "path": "/accounts/dashboard/",
      "tag": "Accounts",
      "summary": "Get the dashboard for an account context",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "role": {
              "type": "string"
            },
            "apartment_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "status": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getadmin_apartments": {
      "id": "getadmin_apartments",
      "method": "GET",
      "path": "/admin/apartments/",
      "tag": "Admin",
      "summary": "List all apartments",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "q",
          "required": false,
          "type": "string",
          "description": "عبارت جست‌وجو"
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getadmin_overview": {
      "id": "getadmin_overview",
      "method": "GET",
      "path": "/admin/overview/",
      "tag": "Admin",
      "summary": "Platform overview for super admins",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getadmin_users": {
      "id": "getadmin_users",
      "method": "GET",
      "path": "/admin/users/",
      "tag": "Admin",
      "summary": "List all users",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "q",
          "required": false,
          "type": "string",
          "description": "عبارت جست‌وجو"
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postadmin_users_id_super_admin": {
      "id": "postadmin_users_id_super_admin",
      "method": "POST",
      "path": "/admin/users/{id}/super-admin/",
      "tag": "Admin",
      "summary": "Grant super admin access",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {},
          "required": [],
          "open": true,
          "description": "بدنهٔ JSON — جزئیات در README.md"
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deleteadmin_users_id_super_admin": {
      "id": "deleteadmin_users_id_super_admin",
      "method": "DELETE",
      "path": "/admin/users/{id}/super-admin/",
      "tag": "Admin",
      "summary": "Revoke super admin access",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postapartments": {
      "id": "postapartments",
      "method": "POST",
      "path": "/apartments/",
      "tag": "Apartments",
      "summary": "Register a new apartment",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "description": {
              "type": "string"
            },
            "details": {
              "type": "object"
            },
            "options": {
              "type": "array",
              "itemsType": "string"
            },
            "resident": {
              "type": "string"
            },
            "residents": {
              "type": "array",
              "itemsType": "string"
            },
            "role": {
              "type": "string"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "units": {
              "type": "array",
              "itemsType": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putapartments_apartment_id": {
      "id": "putapartments_apartment_id",
      "method": "PUT",
      "path": "/apartments/{apartment_id}/",
      "tag": "Apartments",
      "summary": "Update an apartment",
      "security": true,
      "pathParams": [
        {
          "name": "apartment_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "description": {
              "type": "string"
            },
            "details": {
              "type": "object"
            },
            "options": {
              "type": "array",
              "itemsType": "string"
            },
            "resident": {
              "type": "string"
            },
            "residents": {
              "type": "array",
              "itemsType": "string"
            },
            "role": {
              "type": "string"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "units": {
              "type": "array",
              "itemsType": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deleteapartments_apartment_id": {
      "id": "deleteapartments_apartment_id",
      "method": "DELETE",
      "path": "/apartments/{apartment_id}/",
      "tag": "Apartments",
      "summary": "Delete an apartment",
      "security": true,
      "pathParams": [
        {
          "name": "apartment_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getapartments_apartment_id_dashboard": {
      "id": "getapartments_apartment_id_dashboard",
      "method": "GET",
      "path": "/apartments/{apartment_id}/dashboard/",
      "tag": "Apartments",
      "summary": "Manager dashboard for the active building",
      "security": true,
      "pathParams": [
        {
          "name": "apartment_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getapartments_apartment_id_rules": {
      "id": "getapartments_apartment_id_rules",
      "method": "GET",
      "path": "/apartments/{apartment_id}/rules/",
      "tag": "Apartments",
      "summary": "List an apartment's rules",
      "security": true,
      "pathParams": [
        {
          "name": "apartment_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putapartments_apartment_id_status": {
      "id": "putapartments_apartment_id_status",
      "method": "PUT",
      "path": "/apartments/{apartment_id}/status/",
      "tag": "Apartments",
      "summary": "Update an apartment's status",
      "security": true,
      "pathParams": [
        {
          "name": "apartment_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "description": {
              "type": "string"
            },
            "details": {
              "type": "object"
            },
            "options": {
              "type": "array",
              "itemsType": "string"
            },
            "resident": {
              "type": "string"
            },
            "residents": {
              "type": "array",
              "itemsType": "string"
            },
            "role": {
              "type": "string"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "units": {
              "type": "array",
              "itemsType": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postapartments_apartment_id_units": {
      "id": "postapartments_apartment_id_units",
      "method": "POST",
      "path": "/apartments/{apartment_id}/units/",
      "tag": "Apartments",
      "summary": "Create units in an apartment",
      "security": true,
      "pathParams": [
        {
          "name": "apartment_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "description": {
              "type": "string"
            },
            "details": {
              "type": "object"
            },
            "options": {
              "type": "array",
              "itemsType": "string"
            },
            "resident": {
              "type": "string"
            },
            "residents": {
              "type": "array",
              "itemsType": "string"
            },
            "role": {
              "type": "string"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "units": {
              "type": "array",
              "itemsType": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getauth_captcha": {
      "id": "getauth_captcha",
      "method": "GET",
      "path": "/auth/captcha/",
      "tag": "Auth",
      "summary": "Generate a captcha challenge",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "captcha"
      },
      "ws": false
    },
    "postauth_captcha_validation": {
      "id": "postauth_captcha_validation",
      "method": "POST",
      "path": "/auth/captcha/validation/",
      "tag": "Auth",
      "summary": "Validate a captcha answer",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "token": {
              "type": "string"
            },
            "answer": {
              "type": "string"
            },
            "purpose": {
              "type": "string"
            }
          },
          "required": [
            "token",
            "answer"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postauth_otp": {
      "id": "postauth_otp",
      "method": "POST",
      "path": "/auth/otp/",
      "tag": "Auth",
      "summary": "Send a one-time code by SMS",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "phone_number": {
              "type": "string"
            }
          },
          "required": [
            "phone_number"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postauth_otp_verification": {
      "id": "postauth_otp_verification",
      "method": "POST",
      "path": "/auth/otp/verification/",
      "tag": "Auth",
      "summary": "Verify a one-time code",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "phone_number": {
              "type": "string"
            },
            "otp_code": {
              "type": "string"
            }
          },
          "required": [
            "phone_number",
            "otp_code"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postauth_password": {
      "id": "postauth_password",
      "method": "POST",
      "path": "/auth/password/",
      "tag": "Auth",
      "summary": "Reset password with a one-time code",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "phone_number": {
              "type": "string"
            },
            "otp_code": {
              "type": "string"
            },
            "password": {
              "type": "string"
            }
          },
          "required": [
            "phone_number",
            "otp_code",
            "password"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postauth_registrations": {
      "id": "postauth_registrations",
      "method": "POST",
      "path": "/auth/registrations/",
      "tag": "Auth",
      "summary": "Request a signup code",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "phone_number": {
              "type": "string"
            },
            "captcha_token": {
              "type": "string"
            }
          },
          "required": [
            "phone_number",
            "captcha_token"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postauth_registrations_mobile": {
      "id": "postauth_registrations_mobile",
      "method": "POST",
      "path": "/auth/registrations/mobile/",
      "tag": "Auth",
      "summary": "Complete mobile signup",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "phone_number": {
              "type": "string"
            },
            "first_name": {
              "type": "string"
            },
            "last_name": {
              "type": "string"
            },
            "password": {
              "type": "string"
            }
          },
          "required": [
            "phone_number"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postauth_registrations_verification": {
      "id": "postauth_registrations_verification",
      "method": "POST",
      "path": "/auth/registrations/verification/",
      "tag": "Auth",
      "summary": "Verify a signup code and create the account",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "phone_number": {
              "type": "string"
            },
            "otp_code": {
              "type": "string"
            },
            "first_name": {
              "type": "string"
            },
            "last_name": {
              "type": "string"
            },
            "password": {
              "type": "string"
            }
          },
          "required": [
            "phone_number",
            "otp_code"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postauth_sessions_mobile": {
      "id": "postauth_sessions_mobile",
      "method": "POST",
      "path": "/auth/sessions/mobile/",
      "tag": "Auth",
      "summary": "Send a mobile sign-in code",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "phone_number": {
              "type": "string"
            }
          },
          "required": [
            "phone_number"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postauth_sessions_mobile_registration": {
      "id": "postauth_sessions_mobile_registration",
      "method": "POST",
      "path": "/auth/sessions/mobile/registration/",
      "tag": "Auth",
      "summary": "Complete mobile registration",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "phone_number": {
              "type": "string"
            },
            "otp_code": {
              "type": "string"
            },
            "first_name": {
              "type": "string"
            },
            "last_name": {
              "type": "string"
            }
          },
          "required": [
            "phone_number",
            "first_name",
            "last_name"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postauth_sessions_mobile_verification": {
      "id": "postauth_sessions_mobile_verification",
      "method": "POST",
      "path": "/auth/sessions/mobile/verification/",
      "tag": "Auth",
      "summary": "Verify a mobile sign-in code",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "phone_number": {
              "type": "string"
            },
            "otp_code": {
              "type": "string"
            }
          },
          "required": [
            "phone_number",
            "otp_code"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postauth_sessions_password": {
      "id": "postauth_sessions_password",
      "method": "POST",
      "path": "/auth/sessions/password/",
      "tag": "Auth",
      "summary": "Sign in with phone number and password",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "phone_number": {
              "type": "string"
            },
            "password": {
              "type": "string"
            },
            "captcha_token": {
              "type": "string"
            }
          },
          "required": [
            "phone_number",
            "password"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postauth_sessions_web": {
      "id": "postauth_sessions_web",
      "method": "POST",
      "path": "/auth/sessions/web/",
      "tag": "Auth",
      "summary": "Request a web sign-in code",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "phone_number": {
              "type": "string"
            },
            "captcha_token": {
              "type": "string"
            }
          },
          "required": [
            "phone_number",
            "captcha_token"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postauth_sessions_web_verification": {
      "id": "postauth_sessions_web_verification",
      "method": "POST",
      "path": "/auth/sessions/web/verification/",
      "tag": "Auth",
      "summary": "Verify a web sign-in code",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "phone_number": {
              "type": "string"
            },
            "otp_code": {
              "type": "string"
            }
          },
          "required": [
            "phone_number",
            "otp_code"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postauth_token": {
      "id": "postauth_token",
      "method": "POST",
      "path": "/auth/token/",
      "tag": "Auth",
      "summary": "Obtain a JWT access and refresh pair",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "phone_number": {
              "type": "string"
            },
            "password": {
              "type": "string"
            }
          },
          "required": [
            "phone_number",
            "password"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "tokens"
      },
      "ws": false
    },
    "postauth_token_refresh": {
      "id": "postauth_token_refresh",
      "method": "POST",
      "path": "/auth/token/refresh/",
      "tag": "Auth",
      "summary": "Refresh a JWT access token",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "refresh": {
              "type": "string"
            }
          },
          "required": [
            "refresh"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "tokens"
      },
      "ws": false
    },
    "getbills": {
      "id": "getbills",
      "method": "GET",
      "path": "/bills/",
      "tag": "Bills",
      "summary": "List bills",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "postbills_inquiry": {
      "id": "postbills_inquiry",
      "method": "POST",
      "path": "/bills/inquiry/",
      "tag": "Bills",
      "summary": "Look up a bill for payment",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "code": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "error": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_ids": {
              "type": "array",
              "itemsType": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getbills_search": {
      "id": "getbills_search",
      "method": "GET",
      "path": "/bills/search/",
      "tag": "Bills",
      "summary": "Search bills",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        },
        {
          "name": "q",
          "required": false,
          "type": "string",
          "description": "عبارت جست‌وجو"
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getbills_id": {
      "id": "getbills_id",
      "method": "GET",
      "path": "/bills/{id}/",
      "tag": "Bills",
      "summary": "Get a bill",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putbills_id": {
      "id": "putbills_id",
      "method": "PUT",
      "path": "/bills/{id}/",
      "tag": "Bills",
      "summary": "Update a bill",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "code": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "error": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_ids": {
              "type": "array",
              "itemsType": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "patchbills_id": {
      "id": "patchbills_id",
      "method": "PATCH",
      "path": "/bills/{id}/",
      "tag": "Bills",
      "summary": "Partially update a bill",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "code": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "error": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_ids": {
              "type": "array",
              "itemsType": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deletebills_id": {
      "id": "deletebills_id",
      "method": "DELETE",
      "path": "/bills/{id}/",
      "tag": "Bills",
      "summary": "Delete a bill",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postbills_id_shares": {
      "id": "postbills_id_shares",
      "method": "POST",
      "path": "/bills/{id}/shares/",
      "tag": "Bills",
      "summary": "Assign a bill's shares to units",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "code": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "error": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_ids": {
              "type": "array",
              "itemsType": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getbills_id_statement": {
      "id": "getbills_id_statement",
      "method": "GET",
      "path": "/bills/{id}/statement/",
      "tag": "Bills",
      "summary": "Get a bill's statement",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getasset_assignments": {
      "id": "getasset_assignments",
      "method": "GET",
      "path": "/asset-assignments/",
      "tag": "Assets",
      "summary": "List parking/storage assignments",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postasset_assignments": {
      "id": "postasset_assignments",
      "method": "POST",
      "path": "/asset-assignments/",
      "tag": "Assets",
      "summary": "Assign parking or storage to a unit",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "area_sqm": {
              "type": "number"
            },
            "assigned_to_role": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "ends_on": {
              "type": "string",
              "format": "date"
            },
            "floor": {
              "type": "number"
            },
            "parking_id": {
              "type": "string",
              "format": "uuid"
            },
            "spot_type": {
              "type": "string"
            },
            "starts_on": {
              "type": "string",
              "format": "date"
            },
            "storage_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deleteasset_assignments_id": {
      "id": "deleteasset_assignments_id",
      "method": "DELETE",
      "path": "/asset-assignments/{id}/",
      "tag": "Assets",
      "summary": "Release an assignment",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getparking_spots": {
      "id": "getparking_spots",
      "method": "GET",
      "path": "/parking-spots/",
      "tag": "Assets",
      "summary": "List parking spots",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postparking_spots": {
      "id": "postparking_spots",
      "method": "POST",
      "path": "/parking-spots/",
      "tag": "Assets",
      "summary": "Create a parking spot",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "area_sqm": {
              "type": "number"
            },
            "assigned_to_role": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "ends_on": {
              "type": "string",
              "format": "date"
            },
            "floor": {
              "type": "number"
            },
            "parking_id": {
              "type": "string",
              "format": "uuid"
            },
            "spot_type": {
              "type": "string"
            },
            "starts_on": {
              "type": "string",
              "format": "date"
            },
            "storage_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putparking_spots_id": {
      "id": "putparking_spots_id",
      "method": "PUT",
      "path": "/parking-spots/{id}/",
      "tag": "Assets",
      "summary": "Update a parking spot",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "area_sqm": {
              "type": "number"
            },
            "assigned_to_role": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "ends_on": {
              "type": "string",
              "format": "date"
            },
            "floor": {
              "type": "number"
            },
            "parking_id": {
              "type": "string",
              "format": "uuid"
            },
            "spot_type": {
              "type": "string"
            },
            "starts_on": {
              "type": "string",
              "format": "date"
            },
            "storage_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deleteparking_spots_id": {
      "id": "deleteparking_spots_id",
      "method": "DELETE",
      "path": "/parking-spots/{id}/",
      "tag": "Assets",
      "summary": "Soft-delete a parking spot",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getstorage_units": {
      "id": "getstorage_units",
      "method": "GET",
      "path": "/storage-units/",
      "tag": "Assets",
      "summary": "List storage lockers",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "poststorage_units": {
      "id": "poststorage_units",
      "method": "POST",
      "path": "/storage-units/",
      "tag": "Assets",
      "summary": "Create a storage locker",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "area_sqm": {
              "type": "number"
            },
            "assigned_to_role": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "ends_on": {
              "type": "string",
              "format": "date"
            },
            "floor": {
              "type": "number"
            },
            "parking_id": {
              "type": "string",
              "format": "uuid"
            },
            "spot_type": {
              "type": "string"
            },
            "starts_on": {
              "type": "string",
              "format": "date"
            },
            "storage_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putstorage_units_id": {
      "id": "putstorage_units_id",
      "method": "PUT",
      "path": "/storage-units/{id}/",
      "tag": "Assets",
      "summary": "Update a storage locker",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "area_sqm": {
              "type": "number"
            },
            "assigned_to_role": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "ends_on": {
              "type": "string",
              "format": "date"
            },
            "floor": {
              "type": "number"
            },
            "parking_id": {
              "type": "string",
              "format": "uuid"
            },
            "spot_type": {
              "type": "string"
            },
            "starts_on": {
              "type": "string",
              "format": "date"
            },
            "storage_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deletestorage_units_id": {
      "id": "deletestorage_units_id",
      "method": "DELETE",
      "path": "/storage-units/{id}/",
      "tag": "Assets",
      "summary": "Soft-delete a storage locker",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getunit_profiles": {
      "id": "getunit_profiles",
      "method": "GET",
      "path": "/unit-profiles/",
      "tag": "Assets",
      "summary": "List unit profiles (area, occupants, vacant)",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "getunit_profiles_unit_id": {
      "id": "getunit_profiles_unit_id",
      "method": "GET",
      "path": "/unit-profiles/{unit_id}/",
      "tag": "Assets",
      "summary": "Get a unit profile",
      "security": true,
      "pathParams": [
        {
          "name": "unit_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putunit_profiles_unit_id": {
      "id": "putunit_profiles_unit_id",
      "method": "PUT",
      "path": "/unit-profiles/{unit_id}/",
      "tag": "Assets",
      "summary": "Update area / occupants / vacant flag",
      "security": true,
      "pathParams": [
        {
          "name": "unit_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "area_sqm": {
              "type": "number"
            },
            "assigned_to_role": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "ends_on": {
              "type": "string",
              "format": "date"
            },
            "floor": {
              "type": "number"
            },
            "parking_id": {
              "type": "string",
              "format": "uuid"
            },
            "spot_type": {
              "type": "string"
            },
            "starts_on": {
              "type": "string",
              "format": "date"
            },
            "storage_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getcharge_policies": {
      "id": "getcharge_policies",
      "method": "GET",
      "path": "/charge-policies/",
      "tag": "Charge policies",
      "summary": "Owner vs resident payer policy",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "putcharge_policies": {
      "id": "putcharge_policies",
      "method": "PUT",
      "path": "/charge-policies/",
      "tag": "Charge policies",
      "summary": "Update payer policy",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "account_holder": {
              "type": "string"
            },
            "amount": {
              "type": "number"
            },
            "bank_name": {
              "type": "string"
            },
            "charge_type": {
              "type": "string"
            },
            "ends_on": {
              "type": "string",
              "format": "date"
            },
            "iban": {
              "type": "string"
            },
            "owner_share_percent": {
              "type": "number"
            },
            "payer": {
              "type": "string"
            },
            "starts_on": {
              "type": "string",
              "format": "date"
            },
            "status": {
              "type": "string"
            },
            "unit": {
              "type": "string",
              "format": "uuid"
            },
            "unit_charge_id": {
              "type": "string",
              "format": "uuid"
            },
            "vacant_payer": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getcharge_policies_overrides": {
      "id": "getcharge_policies_overrides",
      "method": "GET",
      "path": "/charge-policies/overrides/",
      "tag": "Charge policies",
      "summary": "List payer overrides",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postcharge_policies_overrides": {
      "id": "postcharge_policies_overrides",
      "method": "POST",
      "path": "/charge-policies/overrides/",
      "tag": "Charge policies",
      "summary": "Create a payer override",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "account_holder": {
              "type": "string"
            },
            "amount": {
              "type": "number"
            },
            "bank_name": {
              "type": "string"
            },
            "charge_type": {
              "type": "string"
            },
            "ends_on": {
              "type": "string",
              "format": "date"
            },
            "iban": {
              "type": "string"
            },
            "owner_share_percent": {
              "type": "number"
            },
            "payer": {
              "type": "string"
            },
            "starts_on": {
              "type": "string",
              "format": "date"
            },
            "status": {
              "type": "string"
            },
            "unit": {
              "type": "string",
              "format": "uuid"
            },
            "unit_charge_id": {
              "type": "string",
              "format": "uuid"
            },
            "vacant_payer": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deletecharge_policies_overrides_id": {
      "id": "deletecharge_policies_overrides_id",
      "method": "DELETE",
      "path": "/charge-policies/overrides/{id}/",
      "tag": "Charge policies",
      "summary": "Soft-delete a payer override",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getcharge_policies_preview": {
      "id": "getcharge_policies_preview",
      "method": "GET",
      "path": "/charge-policies/preview/",
      "tag": "Charge policies",
      "summary": "Who pays this charge line",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "getdirect_debits": {
      "id": "getdirect_debits",
      "method": "GET",
      "path": "/direct-debits/",
      "tag": "Charge policies",
      "summary": "List direct-debit mandates",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postdirect_debits": {
      "id": "postdirect_debits",
      "method": "POST",
      "path": "/direct-debits/",
      "tag": "Charge policies",
      "summary": "Create a mandate",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "account_holder": {
              "type": "string"
            },
            "amount": {
              "type": "number"
            },
            "bank_name": {
              "type": "string"
            },
            "charge_type": {
              "type": "string"
            },
            "ends_on": {
              "type": "string",
              "format": "date"
            },
            "iban": {
              "type": "string"
            },
            "owner_share_percent": {
              "type": "number"
            },
            "payer": {
              "type": "string"
            },
            "starts_on": {
              "type": "string",
              "format": "date"
            },
            "status": {
              "type": "string"
            },
            "unit": {
              "type": "string",
              "format": "uuid"
            },
            "unit_charge_id": {
              "type": "string",
              "format": "uuid"
            },
            "vacant_payer": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putdirect_debits_id": {
      "id": "putdirect_debits_id",
      "method": "PUT",
      "path": "/direct-debits/{id}/",
      "tag": "Charge policies",
      "summary": "Pause, activate, or revoke a mandate",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "account_holder": {
              "type": "string"
            },
            "amount": {
              "type": "number"
            },
            "bank_name": {
              "type": "string"
            },
            "charge_type": {
              "type": "string"
            },
            "ends_on": {
              "type": "string",
              "format": "date"
            },
            "iban": {
              "type": "string"
            },
            "owner_share_percent": {
              "type": "number"
            },
            "payer": {
              "type": "string"
            },
            "starts_on": {
              "type": "string",
              "format": "date"
            },
            "status": {
              "type": "string"
            },
            "unit": {
              "type": "string",
              "format": "uuid"
            },
            "unit_charge_id": {
              "type": "string",
              "format": "uuid"
            },
            "vacant_payer": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postdirect_debits_id_charges": {
      "id": "postdirect_debits_id_charges",
      "method": "POST",
      "path": "/direct-debits/{id}/charges/",
      "tag": "Charge policies",
      "summary": "Record a collection attempt",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "account_holder": {
              "type": "string"
            },
            "amount": {
              "type": "number"
            },
            "bank_name": {
              "type": "string"
            },
            "charge_type": {
              "type": "string"
            },
            "ends_on": {
              "type": "string",
              "format": "date"
            },
            "iban": {
              "type": "string"
            },
            "owner_share_percent": {
              "type": "number"
            },
            "payer": {
              "type": "string"
            },
            "starts_on": {
              "type": "string",
              "format": "date"
            },
            "status": {
              "type": "string"
            },
            "unit": {
              "type": "string",
              "format": "uuid"
            },
            "unit_charge_id": {
              "type": "string",
              "format": "uuid"
            },
            "vacant_payer": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getexpenses": {
      "id": "getexpenses",
      "method": "GET",
      "path": "/expenses/",
      "tag": "Expenses",
      "summary": "List building expenses",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postexpenses": {
      "id": "postexpenses",
      "method": "POST",
      "path": "/expenses/",
      "tag": "Expenses",
      "summary": "Register an expense",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "amount": {
              "type": "number"
            },
            "category": {
              "type": "string"
            },
            "expense_date": {
              "type": "string",
              "format": "date"
            },
            "note": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "vendor_name": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getexpenses_id": {
      "id": "getexpenses_id",
      "method": "GET",
      "path": "/expenses/{id}/",
      "tag": "Expenses",
      "summary": "Expense detail",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putexpenses_id": {
      "id": "putexpenses_id",
      "method": "PUT",
      "path": "/expenses/{id}/",
      "tag": "Expenses",
      "summary": "Update an expense",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "amount": {
              "type": "number"
            },
            "category": {
              "type": "string"
            },
            "expense_date": {
              "type": "string",
              "format": "date"
            },
            "note": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "vendor_name": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deleteexpenses_id": {
      "id": "deleteexpenses_id",
      "method": "DELETE",
      "path": "/expenses/{id}/",
      "tag": "Expenses",
      "summary": "Soft-delete an expense",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postexpenses_id_receipts": {
      "id": "postexpenses_id_receipts",
      "method": "POST",
      "path": "/expenses/{id}/receipts/",
      "tag": "Expenses",
      "summary": "Upload expense receipt",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "amount": {
              "type": "number"
            },
            "category": {
              "type": "string"
            },
            "expense_date": {
              "type": "string",
              "format": "date"
            },
            "note": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "vendor_name": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getfunds": {
      "id": "getfunds",
      "method": "GET",
      "path": "/funds/",
      "tag": "Funds",
      "summary": "List building funds",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postfunds": {
      "id": "postfunds",
      "method": "POST",
      "path": "/funds/",
      "tag": "Funds",
      "summary": "Create a building fund",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "account_holder": {
              "type": "string"
            },
            "amount": {
              "type": "number"
            },
            "bank_name": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "direction": {
              "type": "string"
            },
            "entry_type": {
              "type": "string"
            },
            "fund_type": {
              "type": "string"
            },
            "iban": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "occurred_at": {
              "type": "string",
              "format": "date-time"
            },
            "opening_balance": {
              "type": "number"
            },
            "title": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getfunds_summary": {
      "id": "getfunds_summary",
      "method": "GET",
      "path": "/funds/summary/",
      "tag": "Funds",
      "summary": "All funds with balances",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postfunds_transfers": {
      "id": "postfunds_transfers",
      "method": "POST",
      "path": "/funds/transfers/",
      "tag": "Funds",
      "summary": "Transfer between funds",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "account_holder": {
              "type": "string"
            },
            "amount": {
              "type": "number"
            },
            "bank_name": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "direction": {
              "type": "string"
            },
            "entry_type": {
              "type": "string"
            },
            "fund_type": {
              "type": "string"
            },
            "iban": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "occurred_at": {
              "type": "string",
              "format": "date-time"
            },
            "opening_balance": {
              "type": "number"
            },
            "title": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getfunds_id": {
      "id": "getfunds_id",
      "method": "GET",
      "path": "/funds/{id}/",
      "tag": "Funds",
      "summary": "Fund detail with balance",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putfunds_id": {
      "id": "putfunds_id",
      "method": "PUT",
      "path": "/funds/{id}/",
      "tag": "Funds",
      "summary": "Update a fund",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "account_holder": {
              "type": "string"
            },
            "amount": {
              "type": "number"
            },
            "bank_name": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "direction": {
              "type": "string"
            },
            "entry_type": {
              "type": "string"
            },
            "fund_type": {
              "type": "string"
            },
            "iban": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "occurred_at": {
              "type": "string",
              "format": "date-time"
            },
            "opening_balance": {
              "type": "number"
            },
            "title": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deletefunds_id": {
      "id": "deletefunds_id",
      "method": "DELETE",
      "path": "/funds/{id}/",
      "tag": "Funds",
      "summary": "Soft-delete a fund",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getfunds_id_entries": {
      "id": "getfunds_id_entries",
      "method": "GET",
      "path": "/funds/{id}/entries/",
      "tag": "Funds",
      "summary": "List ledger entries",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postfunds_id_entries": {
      "id": "postfunds_id_entries",
      "method": "POST",
      "path": "/funds/{id}/entries/",
      "tag": "Funds",
      "summary": "Add a ledger entry",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "account_holder": {
              "type": "string"
            },
            "amount": {
              "type": "number"
            },
            "bank_name": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "direction": {
              "type": "string"
            },
            "entry_type": {
              "type": "string"
            },
            "fund_type": {
              "type": "string"
            },
            "iban": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "occurred_at": {
              "type": "string",
              "format": "date-time"
            },
            "opening_balance": {
              "type": "number"
            },
            "title": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getprepayments": {
      "id": "getprepayments",
      "method": "GET",
      "path": "/prepayments/",
      "tag": "Charge policies",
      "summary": "List unit prepayments",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postprepayments": {
      "id": "postprepayments",
      "method": "POST",
      "path": "/prepayments/",
      "tag": "Charge policies",
      "summary": "Record a prepayment",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "account_holder": {
              "type": "string"
            },
            "amount": {
              "type": "number"
            },
            "bank_name": {
              "type": "string"
            },
            "charge_type": {
              "type": "string"
            },
            "ends_on": {
              "type": "string",
              "format": "date"
            },
            "iban": {
              "type": "string"
            },
            "owner_share_percent": {
              "type": "number"
            },
            "payer": {
              "type": "string"
            },
            "starts_on": {
              "type": "string",
              "format": "date"
            },
            "status": {
              "type": "string"
            },
            "unit": {
              "type": "string",
              "format": "uuid"
            },
            "unit_charge_id": {
              "type": "string",
              "format": "uuid"
            },
            "vacant_payer": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getsettlements": {
      "id": "getsettlements",
      "method": "GET",
      "path": "/settlements/",
      "tag": "Settlements",
      "summary": "List cash / card settlements",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postsettlements": {
      "id": "postsettlements",
      "method": "POST",
      "path": "/settlements/",
      "tag": "Settlements",
      "summary": "Record cash or card-to-card payment",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "amount": {
              "type": "number"
            },
            "applies_to": {
              "type": "string"
            },
            "method": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "payer_name": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putsettlements_id": {
      "id": "putsettlements_id",
      "method": "PUT",
      "path": "/settlements/{id}/",
      "tag": "Settlements",
      "summary": "Confirm or reject a settlement",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "amount": {
              "type": "number"
            },
            "applies_to": {
              "type": "string"
            },
            "method": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "payer_name": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getcharge_splits_preview": {
      "id": "getcharge_splits_preview",
      "method": "GET",
      "path": "/charge-splits/preview/",
      "tag": "Charges",
      "summary": "Preview charge split by area / occupants / parking",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "gethandovers": {
      "id": "gethandovers",
      "method": "GET",
      "path": "/handovers/",
      "tag": "Building life",
      "summary": "Unit move-in / move-out",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "posthandovers": {
      "id": "posthandovers",
      "method": "POST",
      "path": "/handovers/",
      "tag": "Building life",
      "summary": "Record a handover",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "agenda": {
              "type": "string"
            },
            "attendances": {
              "type": "array",
              "itemsType": "string"
            },
            "carrier": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "checklist": {
              "type": "array",
              "itemsType": "string"
            },
            "code": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "full_name": {
              "type": "string"
            },
            "happened_on": {
              "type": "string",
              "format": "date"
            },
            "kind": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "meter_type": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "national_id": {
              "type": "string",
              "format": "uuid"
            },
            "note": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "purpose": {
              "type": "string"
            },
            "read_on": {
              "type": "string",
              "format": "date"
            },
            "received_by": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "shift": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "value": {
              "type": "string"
            },
            "vehicle_plate": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getincomes": {
      "id": "getincomes",
      "method": "GET",
      "path": "/incomes/",
      "tag": "Incomes & ledger",
      "summary": "List building incomes",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postincomes": {
      "id": "postincomes",
      "method": "POST",
      "path": "/incomes/",
      "tag": "Incomes & ledger",
      "summary": "Register building income",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "category": {
              "type": "string"
            },
            "direction": {
              "type": "string"
            },
            "fund_id": {
              "type": "string",
              "format": "uuid"
            },
            "income_date": {
              "type": "string",
              "format": "date"
            },
            "note": {
              "type": "string"
            },
            "payer_name": {
              "type": "string"
            },
            "title": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deleteincomes_id": {
      "id": "deleteincomes_id",
      "method": "DELETE",
      "path": "/incomes/{id}/",
      "tag": "Incomes & ledger",
      "summary": "Soft-delete an income",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getmeetings": {
      "id": "getmeetings",
      "method": "GET",
      "path": "/meetings/",
      "tag": "Organisation",
      "summary": "Assemblies and board meetings",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postmeetings": {
      "id": "postmeetings",
      "method": "POST",
      "path": "/meetings/",
      "tag": "Organisation",
      "summary": "Schedule a meeting",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "agenda": {
              "type": "string"
            },
            "attendances": {
              "type": "array",
              "itemsType": "string"
            },
            "carrier": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "full_name": {
              "type": "string"
            },
            "happened_on": {
              "type": "string",
              "format": "date"
            },
            "kind": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "meter_type": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "national_id": {
              "type": "string",
              "format": "uuid"
            },
            "note": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "purpose": {
              "type": "string"
            },
            "read_on": {
              "type": "string",
              "format": "date"
            },
            "received_by": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "shift": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "value": {
              "type": "string"
            },
            "vehicle_plate": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getmeetings_id": {
      "id": "getmeetings_id",
      "method": "GET",
      "path": "/meetings/{id}/",
      "tag": "Organisation",
      "summary": "Meeting detail with attendance",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putmeetings_id": {
      "id": "putmeetings_id",
      "method": "PUT",
      "path": "/meetings/{id}/",
      "tag": "Organisation",
      "summary": "Update minutes / schedule",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "agenda": {
              "type": "string"
            },
            "attendances": {
              "type": "array",
              "itemsType": "string"
            },
            "carrier": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "full_name": {
              "type": "string"
            },
            "happened_on": {
              "type": "string",
              "format": "date"
            },
            "kind": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "meter_type": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "national_id": {
              "type": "string",
              "format": "uuid"
            },
            "note": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "purpose": {
              "type": "string"
            },
            "read_on": {
              "type": "string",
              "format": "date"
            },
            "received_by": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "shift": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "value": {
              "type": "string"
            },
            "vehicle_plate": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getmeters": {
      "id": "getmeters",
      "method": "GET",
      "path": "/meters/",
      "tag": "Building life",
      "summary": "Utility meters",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postmeters": {
      "id": "postmeters",
      "method": "POST",
      "path": "/meters/",
      "tag": "Building life",
      "summary": "Register a meter",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "agenda": {
              "type": "string"
            },
            "attendances": {
              "type": "array",
              "itemsType": "string"
            },
            "carrier": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "full_name": {
              "type": "string"
            },
            "happened_on": {
              "type": "string",
              "format": "date"
            },
            "kind": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "meter_type": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "national_id": {
              "type": "string",
              "format": "uuid"
            },
            "note": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "purpose": {
              "type": "string"
            },
            "read_on": {
              "type": "string",
              "format": "date"
            },
            "received_by": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "shift": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "value": {
              "type": "string"
            },
            "vehicle_plate": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getmeters_id_readings": {
      "id": "getmeters_id_readings",
      "method": "GET",
      "path": "/meters/{id}/readings/",
      "tag": "Building life",
      "summary": "Meter readings",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postmeters_id_readings": {
      "id": "postmeters_id_readings",
      "method": "POST",
      "path": "/meters/{id}/readings/",
      "tag": "Building life",
      "summary": "Add a reading",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "agenda": {
              "type": "string"
            },
            "attendances": {
              "type": "array",
              "itemsType": "string"
            },
            "carrier": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "full_name": {
              "type": "string"
            },
            "happened_on": {
              "type": "string",
              "format": "date"
            },
            "kind": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "meter_type": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "national_id": {
              "type": "string",
              "format": "uuid"
            },
            "note": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "purpose": {
              "type": "string"
            },
            "read_on": {
              "type": "string",
              "format": "date"
            },
            "received_by": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "shift": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "value": {
              "type": "string"
            },
            "vehicle_plate": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getpackages": {
      "id": "getpackages",
      "method": "GET",
      "path": "/packages/",
      "tag": "Building life",
      "summary": "Lobby packages",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postpackages": {
      "id": "postpackages",
      "method": "POST",
      "path": "/packages/",
      "tag": "Building life",
      "summary": "Receive a package",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "agenda": {
              "type": "string"
            },
            "attendances": {
              "type": "array",
              "itemsType": "string"
            },
            "carrier": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "full_name": {
              "type": "string"
            },
            "happened_on": {
              "type": "string",
              "format": "date"
            },
            "kind": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "meter_type": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "national_id": {
              "type": "string",
              "format": "uuid"
            },
            "note": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "purpose": {
              "type": "string"
            },
            "read_on": {
              "type": "string",
              "format": "date"
            },
            "received_by": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "shift": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "value": {
              "type": "string"
            },
            "vehicle_plate": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putpackages_id": {
      "id": "putpackages_id",
      "method": "PUT",
      "path": "/packages/{id}/",
      "tag": "Building life",
      "summary": "Mark package delivered",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "agenda": {
              "type": "string"
            },
            "attendances": {
              "type": "array",
              "itemsType": "string"
            },
            "carrier": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "full_name": {
              "type": "string"
            },
            "happened_on": {
              "type": "string",
              "format": "date"
            },
            "kind": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "meter_type": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "national_id": {
              "type": "string",
              "format": "uuid"
            },
            "note": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "purpose": {
              "type": "string"
            },
            "read_on": {
              "type": "string",
              "format": "date"
            },
            "received_by": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "shift": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "value": {
              "type": "string"
            },
            "vehicle_plate": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getstaff": {
      "id": "getstaff",
      "method": "GET",
      "path": "/staff/",
      "tag": "Building life",
      "summary": "Building staff directory",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "poststaff": {
      "id": "poststaff",
      "method": "POST",
      "path": "/staff/",
      "tag": "Building life",
      "summary": "Add a staff member",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "agenda": {
              "type": "string"
            },
            "attendances": {
              "type": "array",
              "itemsType": "string"
            },
            "carrier": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "full_name": {
              "type": "string"
            },
            "happened_on": {
              "type": "string",
              "format": "date"
            },
            "kind": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "meter_type": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "national_id": {
              "type": "string",
              "format": "uuid"
            },
            "note": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "purpose": {
              "type": "string"
            },
            "read_on": {
              "type": "string",
              "format": "date"
            },
            "received_by": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "shift": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "value": {
              "type": "string"
            },
            "vehicle_plate": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putstaff_id": {
      "id": "putstaff_id",
      "method": "PUT",
      "path": "/staff/{id}/",
      "tag": "Building life",
      "summary": "Update staff",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "agenda": {
              "type": "string"
            },
            "attendances": {
              "type": "array",
              "itemsType": "string"
            },
            "carrier": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "full_name": {
              "type": "string"
            },
            "happened_on": {
              "type": "string",
              "format": "date"
            },
            "kind": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "meter_type": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "national_id": {
              "type": "string",
              "format": "uuid"
            },
            "note": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "purpose": {
              "type": "string"
            },
            "read_on": {
              "type": "string",
              "format": "date"
            },
            "received_by": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "shift": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "value": {
              "type": "string"
            },
            "vehicle_plate": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deletestaff_id": {
      "id": "deletestaff_id",
      "method": "DELETE",
      "path": "/staff/{id}/",
      "tag": "Building life",
      "summary": "Soft-delete staff",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getunits_unit_id_ledger": {
      "id": "getunits_unit_id_ledger",
      "method": "GET",
      "path": "/units/{unit_id}/ledger/",
      "tag": "Units",
      "summary": "Unit statement of account",
      "security": true,
      "pathParams": [
        {
          "name": "unit_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postunits_unit_id_ledger": {
      "id": "postunits_unit_id_ledger",
      "method": "POST",
      "path": "/units/{unit_id}/ledger/",
      "tag": "Units",
      "summary": "Manual ledger adjustment",
      "security": true,
      "pathParams": [
        {
          "name": "unit_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "agenda": {
              "type": "string"
            },
            "attendances": {
              "type": "array",
              "itemsType": "string"
            },
            "carrier": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "checklist": {
              "type": "array",
              "itemsType": "string"
            },
            "code": {
              "type": "string"
            },
            "contract_end_date": {
              "type": "string",
              "format": "date"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "error": {
              "type": "string"
            },
            "full_name": {
              "type": "string"
            },
            "happened_on": {
              "type": "string",
              "format": "date"
            },
            "is_active": {
              "type": "boolean"
            },
            "kind": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "meter_type": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "national_id": {
              "type": "string",
              "format": "uuid"
            },
            "note": {
              "type": "string"
            },
            "owner_name": {
              "type": "string"
            },
            "owner_phone": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "purpose": {
              "type": "string"
            },
            "read_on": {
              "type": "string",
              "format": "date"
            },
            "received_by": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "resident_phone": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "shift": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_ids": {
              "type": "array",
              "itemsType": "string"
            },
            "value": {
              "type": "string"
            },
            "vehicle_plate": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getvendors": {
      "id": "getvendors",
      "method": "GET",
      "path": "/vendors/",
      "tag": "Building life",
      "summary": "Vendor / contractor directory",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postvendors": {
      "id": "postvendors",
      "method": "POST",
      "path": "/vendors/",
      "tag": "Building life",
      "summary": "Add a vendor",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "agenda": {
              "type": "string"
            },
            "attendances": {
              "type": "array",
              "itemsType": "string"
            },
            "carrier": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "full_name": {
              "type": "string"
            },
            "happened_on": {
              "type": "string",
              "format": "date"
            },
            "kind": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "meter_type": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "national_id": {
              "type": "string",
              "format": "uuid"
            },
            "note": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "purpose": {
              "type": "string"
            },
            "read_on": {
              "type": "string",
              "format": "date"
            },
            "received_by": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "shift": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "value": {
              "type": "string"
            },
            "vehicle_plate": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deletevendors_id": {
      "id": "deletevendors_id",
      "method": "DELETE",
      "path": "/vendors/{id}/",
      "tag": "Building life",
      "summary": "Soft-delete a vendor",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getvisitors": {
      "id": "getvisitors",
      "method": "GET",
      "path": "/visitors/",
      "tag": "Building life",
      "summary": "Visitor / guest log",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postvisitors": {
      "id": "postvisitors",
      "method": "POST",
      "path": "/visitors/",
      "tag": "Building life",
      "summary": "Check in a visitor",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "agenda": {
              "type": "string"
            },
            "attendances": {
              "type": "array",
              "itemsType": "string"
            },
            "carrier": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "full_name": {
              "type": "string"
            },
            "happened_on": {
              "type": "string",
              "format": "date"
            },
            "kind": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "meter_type": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "national_id": {
              "type": "string",
              "format": "uuid"
            },
            "note": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "purpose": {
              "type": "string"
            },
            "read_on": {
              "type": "string",
              "format": "date"
            },
            "received_by": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "shift": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "value": {
              "type": "string"
            },
            "vehicle_plate": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putvisitors_id": {
      "id": "putvisitors_id",
      "method": "PUT",
      "path": "/visitors/{id}/",
      "tag": "Building life",
      "summary": "Check out or update a visitor",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "agenda": {
              "type": "string"
            },
            "attendances": {
              "type": "array",
              "itemsType": "string"
            },
            "carrier": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "full_name": {
              "type": "string"
            },
            "happened_on": {
              "type": "string",
              "format": "date"
            },
            "kind": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "meter_type": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "national_id": {
              "type": "string",
              "format": "uuid"
            },
            "note": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "purpose": {
              "type": "string"
            },
            "read_on": {
              "type": "string",
              "format": "date"
            },
            "received_by": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "shift": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "value": {
              "type": "string"
            },
            "vehicle_plate": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getaccess_credentials": {
      "id": "getaccess_credentials",
      "method": "GET",
      "path": "/access/credentials/",
      "tag": "Access",
      "summary": "List credentials",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postaccess_credentials": {
      "id": "postaccess_credentials",
      "method": "POST",
      "path": "/access/credentials/",
      "tag": "Access",
      "summary": "Issue a credential",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "access_point_id": {
              "type": "string",
              "format": "uuid"
            },
            "amenity_id": {
              "type": "string",
              "format": "uuid"
            },
            "attachments": {
              "type": "array",
              "itemsType": "string"
            },
            "body": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "comments": {
              "type": "array",
              "itemsType": "string"
            },
            "cost": {
              "type": "number"
            },
            "credential_type": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "event_type": {
              "type": "string"
            },
            "fee_amount": {
              "type": "number"
            },
            "hardware_ref": {
              "type": "string"
            },
            "identifier": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_locked": {
              "type": "boolean"
            },
            "lock_on_debt": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "point_type": {
              "type": "string"
            },
            "priority": {
              "type": "string"
            },
            "reason": {
              "type": "string"
            },
            "rules": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putaccess_credentials_id": {
      "id": "putaccess_credentials_id",
      "method": "PUT",
      "path": "/access/credentials/{id}/",
      "tag": "Access",
      "summary": "Enable or revoke a credential",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "access_point_id": {
              "type": "string",
              "format": "uuid"
            },
            "amenity_id": {
              "type": "string",
              "format": "uuid"
            },
            "attachments": {
              "type": "array",
              "itemsType": "string"
            },
            "body": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "comments": {
              "type": "array",
              "itemsType": "string"
            },
            "cost": {
              "type": "number"
            },
            "credential_type": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "event_type": {
              "type": "string"
            },
            "fee_amount": {
              "type": "number"
            },
            "hardware_ref": {
              "type": "string"
            },
            "identifier": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_locked": {
              "type": "boolean"
            },
            "lock_on_debt": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "point_type": {
              "type": "string"
            },
            "priority": {
              "type": "string"
            },
            "reason": {
              "type": "string"
            },
            "rules": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getaccess_events": {
      "id": "getaccess_events",
      "method": "GET",
      "path": "/access/events/",
      "tag": "Access",
      "summary": "Access event log",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postaccess_events": {
      "id": "postaccess_events",
      "method": "POST",
      "path": "/access/events/",
      "tag": "Access",
      "summary": "Record an access event",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "access_point_id": {
              "type": "string",
              "format": "uuid"
            },
            "amenity_id": {
              "type": "string",
              "format": "uuid"
            },
            "attachments": {
              "type": "array",
              "itemsType": "string"
            },
            "body": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "comments": {
              "type": "array",
              "itemsType": "string"
            },
            "cost": {
              "type": "number"
            },
            "credential_type": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "event_type": {
              "type": "string"
            },
            "fee_amount": {
              "type": "number"
            },
            "hardware_ref": {
              "type": "string"
            },
            "identifier": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_locked": {
              "type": "boolean"
            },
            "lock_on_debt": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "point_type": {
              "type": "string"
            },
            "priority": {
              "type": "string"
            },
            "reason": {
              "type": "string"
            },
            "rules": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getaccess_locks": {
      "id": "getaccess_locks",
      "method": "GET",
      "path": "/access/locks/",
      "tag": "Access",
      "summary": "List debtor access locks",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postaccess_locks": {
      "id": "postaccess_locks",
      "method": "POST",
      "path": "/access/locks/",
      "tag": "Access",
      "summary": "Lock or unlock a unit",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "access_point_id": {
              "type": "string",
              "format": "uuid"
            },
            "amenity_id": {
              "type": "string",
              "format": "uuid"
            },
            "attachments": {
              "type": "array",
              "itemsType": "string"
            },
            "body": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "comments": {
              "type": "array",
              "itemsType": "string"
            },
            "cost": {
              "type": "number"
            },
            "credential_type": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "event_type": {
              "type": "string"
            },
            "fee_amount": {
              "type": "number"
            },
            "hardware_ref": {
              "type": "string"
            },
            "identifier": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_locked": {
              "type": "boolean"
            },
            "lock_on_debt": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "point_type": {
              "type": "string"
            },
            "priority": {
              "type": "string"
            },
            "reason": {
              "type": "string"
            },
            "rules": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postaccess_locks_sync": {
      "id": "postaccess_locks_sync",
      "method": "POST",
      "path": "/access/locks/sync/",
      "tag": "Access",
      "summary": "Lock units with unpaid charges",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "access_point_id": {
              "type": "string",
              "format": "uuid"
            },
            "amenity_id": {
              "type": "string",
              "format": "uuid"
            },
            "attachments": {
              "type": "array",
              "itemsType": "string"
            },
            "body": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "comments": {
              "type": "array",
              "itemsType": "string"
            },
            "cost": {
              "type": "number"
            },
            "credential_type": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "event_type": {
              "type": "string"
            },
            "fee_amount": {
              "type": "number"
            },
            "hardware_ref": {
              "type": "string"
            },
            "identifier": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_locked": {
              "type": "boolean"
            },
            "lock_on_debt": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "point_type": {
              "type": "string"
            },
            "priority": {
              "type": "string"
            },
            "reason": {
              "type": "string"
            },
            "rules": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getaccess_points": {
      "id": "getaccess_points",
      "method": "GET",
      "path": "/access/points/",
      "tag": "Access",
      "summary": "List access points",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postaccess_points": {
      "id": "postaccess_points",
      "method": "POST",
      "path": "/access/points/",
      "tag": "Access",
      "summary": "Create an access point",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "access_point_id": {
              "type": "string",
              "format": "uuid"
            },
            "amenity_id": {
              "type": "string",
              "format": "uuid"
            },
            "attachments": {
              "type": "array",
              "itemsType": "string"
            },
            "body": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "comments": {
              "type": "array",
              "itemsType": "string"
            },
            "cost": {
              "type": "number"
            },
            "credential_type": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "event_type": {
              "type": "string"
            },
            "fee_amount": {
              "type": "number"
            },
            "hardware_ref": {
              "type": "string"
            },
            "identifier": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_locked": {
              "type": "boolean"
            },
            "lock_on_debt": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "point_type": {
              "type": "string"
            },
            "priority": {
              "type": "string"
            },
            "reason": {
              "type": "string"
            },
            "rules": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putaccess_points_id": {
      "id": "putaccess_points_id",
      "method": "PUT",
      "path": "/access/points/{id}/",
      "tag": "Access",
      "summary": "Update an access point",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "access_point_id": {
              "type": "string",
              "format": "uuid"
            },
            "amenity_id": {
              "type": "string",
              "format": "uuid"
            },
            "attachments": {
              "type": "array",
              "itemsType": "string"
            },
            "body": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "comments": {
              "type": "array",
              "itemsType": "string"
            },
            "cost": {
              "type": "number"
            },
            "credential_type": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "event_type": {
              "type": "string"
            },
            "fee_amount": {
              "type": "number"
            },
            "hardware_ref": {
              "type": "string"
            },
            "identifier": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_locked": {
              "type": "boolean"
            },
            "lock_on_debt": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "point_type": {
              "type": "string"
            },
            "priority": {
              "type": "string"
            },
            "reason": {
              "type": "string"
            },
            "rules": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getamenities": {
      "id": "getamenities",
      "method": "GET",
      "path": "/amenities/",
      "tag": "Amenities & bookings",
      "summary": "List bookable amenities",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postamenities": {
      "id": "postamenities",
      "method": "POST",
      "path": "/amenities/",
      "tag": "Amenities & bookings",
      "summary": "Create an amenity",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "access_point_id": {
              "type": "string",
              "format": "uuid"
            },
            "amenity_id": {
              "type": "string",
              "format": "uuid"
            },
            "attachments": {
              "type": "array",
              "itemsType": "string"
            },
            "body": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "comments": {
              "type": "array",
              "itemsType": "string"
            },
            "cost": {
              "type": "number"
            },
            "credential_type": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "event_type": {
              "type": "string"
            },
            "fee_amount": {
              "type": "number"
            },
            "hardware_ref": {
              "type": "string"
            },
            "identifier": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_locked": {
              "type": "boolean"
            },
            "lock_on_debt": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "point_type": {
              "type": "string"
            },
            "priority": {
              "type": "string"
            },
            "reason": {
              "type": "string"
            },
            "rules": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putamenities_id": {
      "id": "putamenities_id",
      "method": "PUT",
      "path": "/amenities/{id}/",
      "tag": "Amenities & bookings",
      "summary": "Update an amenity",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "access_point_id": {
              "type": "string",
              "format": "uuid"
            },
            "amenity_id": {
              "type": "string",
              "format": "uuid"
            },
            "attachments": {
              "type": "array",
              "itemsType": "string"
            },
            "body": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "comments": {
              "type": "array",
              "itemsType": "string"
            },
            "cost": {
              "type": "number"
            },
            "credential_type": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "event_type": {
              "type": "string"
            },
            "fee_amount": {
              "type": "number"
            },
            "hardware_ref": {
              "type": "string"
            },
            "identifier": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_locked": {
              "type": "boolean"
            },
            "lock_on_debt": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "point_type": {
              "type": "string"
            },
            "priority": {
              "type": "string"
            },
            "reason": {
              "type": "string"
            },
            "rules": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deleteamenities_id": {
      "id": "deleteamenities_id",
      "method": "DELETE",
      "path": "/amenities/{id}/",
      "tag": "Amenities & bookings",
      "summary": "Soft-delete an amenity",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getbookings": {
      "id": "getbookings",
      "method": "GET",
      "path": "/bookings/",
      "tag": "Amenities & bookings",
      "summary": "List amenity bookings",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postbookings": {
      "id": "postbookings",
      "method": "POST",
      "path": "/bookings/",
      "tag": "Amenities & bookings",
      "summary": "Book an amenity slot",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "access_point_id": {
              "type": "string",
              "format": "uuid"
            },
            "amenity_id": {
              "type": "string",
              "format": "uuid"
            },
            "attachments": {
              "type": "array",
              "itemsType": "string"
            },
            "body": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "comments": {
              "type": "array",
              "itemsType": "string"
            },
            "cost": {
              "type": "number"
            },
            "credential_type": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "event_type": {
              "type": "string"
            },
            "fee_amount": {
              "type": "number"
            },
            "hardware_ref": {
              "type": "string"
            },
            "identifier": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_locked": {
              "type": "boolean"
            },
            "lock_on_debt": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "point_type": {
              "type": "string"
            },
            "priority": {
              "type": "string"
            },
            "reason": {
              "type": "string"
            },
            "rules": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putbookings_id": {
      "id": "putbookings_id",
      "method": "PUT",
      "path": "/bookings/{id}/",
      "tag": "Amenities & bookings",
      "summary": "Approve, reject, or cancel a booking",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "access_point_id": {
              "type": "string",
              "format": "uuid"
            },
            "amenity_id": {
              "type": "string",
              "format": "uuid"
            },
            "attachments": {
              "type": "array",
              "itemsType": "string"
            },
            "body": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "comments": {
              "type": "array",
              "itemsType": "string"
            },
            "cost": {
              "type": "number"
            },
            "credential_type": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "event_type": {
              "type": "string"
            },
            "fee_amount": {
              "type": "number"
            },
            "hardware_ref": {
              "type": "string"
            },
            "identifier": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_locked": {
              "type": "boolean"
            },
            "lock_on_debt": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "point_type": {
              "type": "string"
            },
            "priority": {
              "type": "string"
            },
            "reason": {
              "type": "string"
            },
            "rules": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getmaintenance_categories": {
      "id": "getmaintenance_categories",
      "method": "GET",
      "path": "/maintenance/categories/",
      "tag": "Maintenance",
      "summary": "List ticket categories",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postmaintenance_categories": {
      "id": "postmaintenance_categories",
      "method": "POST",
      "path": "/maintenance/categories/",
      "tag": "Maintenance",
      "summary": "Create a ticket category",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "access_point_id": {
              "type": "string",
              "format": "uuid"
            },
            "amenity_id": {
              "type": "string",
              "format": "uuid"
            },
            "attachments": {
              "type": "array",
              "itemsType": "string"
            },
            "body": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "comments": {
              "type": "array",
              "itemsType": "string"
            },
            "cost": {
              "type": "number"
            },
            "credential_type": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "event_type": {
              "type": "string"
            },
            "fee_amount": {
              "type": "number"
            },
            "hardware_ref": {
              "type": "string"
            },
            "identifier": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_locked": {
              "type": "boolean"
            },
            "lock_on_debt": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "point_type": {
              "type": "string"
            },
            "priority": {
              "type": "string"
            },
            "reason": {
              "type": "string"
            },
            "rules": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getmaintenance_tickets": {
      "id": "getmaintenance_tickets",
      "method": "GET",
      "path": "/maintenance/tickets/",
      "tag": "Maintenance",
      "summary": "List maintenance tickets",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postmaintenance_tickets": {
      "id": "postmaintenance_tickets",
      "method": "POST",
      "path": "/maintenance/tickets/",
      "tag": "Maintenance",
      "summary": "Open a maintenance ticket",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "access_point_id": {
              "type": "string",
              "format": "uuid"
            },
            "amenity_id": {
              "type": "string",
              "format": "uuid"
            },
            "attachments": {
              "type": "array",
              "itemsType": "string"
            },
            "body": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "comments": {
              "type": "array",
              "itemsType": "string"
            },
            "cost": {
              "type": "number"
            },
            "credential_type": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "event_type": {
              "type": "string"
            },
            "fee_amount": {
              "type": "number"
            },
            "hardware_ref": {
              "type": "string"
            },
            "identifier": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_locked": {
              "type": "boolean"
            },
            "lock_on_debt": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "point_type": {
              "type": "string"
            },
            "priority": {
              "type": "string"
            },
            "reason": {
              "type": "string"
            },
            "rules": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getmaintenance_tickets_id": {
      "id": "getmaintenance_tickets_id",
      "method": "GET",
      "path": "/maintenance/tickets/{id}/",
      "tag": "Maintenance",
      "summary": "Ticket detail",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putmaintenance_tickets_id": {
      "id": "putmaintenance_tickets_id",
      "method": "PUT",
      "path": "/maintenance/tickets/{id}/",
      "tag": "Maintenance",
      "summary": "Update ticket status / assignee",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "access_point_id": {
              "type": "string",
              "format": "uuid"
            },
            "amenity_id": {
              "type": "string",
              "format": "uuid"
            },
            "attachments": {
              "type": "array",
              "itemsType": "string"
            },
            "body": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "comments": {
              "type": "array",
              "itemsType": "string"
            },
            "cost": {
              "type": "number"
            },
            "credential_type": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "event_type": {
              "type": "string"
            },
            "fee_amount": {
              "type": "number"
            },
            "hardware_ref": {
              "type": "string"
            },
            "identifier": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_locked": {
              "type": "boolean"
            },
            "lock_on_debt": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "point_type": {
              "type": "string"
            },
            "priority": {
              "type": "string"
            },
            "reason": {
              "type": "string"
            },
            "rules": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postmaintenance_tickets_id_attachments": {
      "id": "postmaintenance_tickets_id_attachments",
      "method": "POST",
      "path": "/maintenance/tickets/{id}/attachments/",
      "tag": "Maintenance",
      "summary": "Attach a photo/file to a ticket",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "access_point_id": {
              "type": "string",
              "format": "uuid"
            },
            "amenity_id": {
              "type": "string",
              "format": "uuid"
            },
            "attachments": {
              "type": "array",
              "itemsType": "string"
            },
            "body": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "comments": {
              "type": "array",
              "itemsType": "string"
            },
            "cost": {
              "type": "number"
            },
            "credential_type": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "event_type": {
              "type": "string"
            },
            "fee_amount": {
              "type": "number"
            },
            "hardware_ref": {
              "type": "string"
            },
            "identifier": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_locked": {
              "type": "boolean"
            },
            "lock_on_debt": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "point_type": {
              "type": "string"
            },
            "priority": {
              "type": "string"
            },
            "reason": {
              "type": "string"
            },
            "rules": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postmaintenance_tickets_id_comments": {
      "id": "postmaintenance_tickets_id_comments",
      "method": "POST",
      "path": "/maintenance/tickets/{id}/comments/",
      "tag": "Maintenance",
      "summary": "Comment on a ticket",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "access_point_id": {
              "type": "string",
              "format": "uuid"
            },
            "amenity_id": {
              "type": "string",
              "format": "uuid"
            },
            "attachments": {
              "type": "array",
              "itemsType": "string"
            },
            "body": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "comments": {
              "type": "array",
              "itemsType": "string"
            },
            "cost": {
              "type": "number"
            },
            "credential_type": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "event_type": {
              "type": "string"
            },
            "fee_amount": {
              "type": "number"
            },
            "hardware_ref": {
              "type": "string"
            },
            "identifier": {
              "type": "string"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_locked": {
              "type": "boolean"
            },
            "lock_on_debt": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "note": {
              "type": "string"
            },
            "point_type": {
              "type": "string"
            },
            "priority": {
              "type": "string"
            },
            "reason": {
              "type": "string"
            },
            "rules": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getboard_members": {
      "id": "getboard_members",
      "method": "GET",
      "path": "/board-members/",
      "tag": "Organisation",
      "summary": "List board members",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postboard_members": {
      "id": "postboard_members",
      "method": "POST",
      "path": "/board-members/",
      "tag": "Organisation",
      "summary": "Add a board member",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "address": {
              "type": "string"
            },
            "all_units": {
              "type": "boolean"
            },
            "apartment_id": {
              "type": "string",
              "format": "uuid"
            },
            "audience": {
              "type": "string"
            },
            "body": {
              "type": "string"
            },
            "can_manage": {
              "type": "boolean"
            },
            "channel": {
              "type": "string"
            },
            "city": {
              "type": "string"
            },
            "full_name": {
              "type": "string"
            },
            "is_24h": {
              "type": "boolean"
            },
            "is_pinned": {
              "type": "boolean"
            },
            "name": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "seat": {
              "type": "string"
            },
            "sort_order": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_ids": {
              "type": "array",
              "itemsType": "string"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putboard_members_id": {
      "id": "putboard_members_id",
      "method": "PUT",
      "path": "/board-members/{id}/",
      "tag": "Organisation",
      "summary": "Update a board member",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "address": {
              "type": "string"
            },
            "all_units": {
              "type": "boolean"
            },
            "apartment_id": {
              "type": "string",
              "format": "uuid"
            },
            "audience": {
              "type": "string"
            },
            "body": {
              "type": "string"
            },
            "can_manage": {
              "type": "boolean"
            },
            "channel": {
              "type": "string"
            },
            "city": {
              "type": "string"
            },
            "full_name": {
              "type": "string"
            },
            "is_24h": {
              "type": "boolean"
            },
            "is_pinned": {
              "type": "boolean"
            },
            "name": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "seat": {
              "type": "string"
            },
            "sort_order": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_ids": {
              "type": "array",
              "itemsType": "string"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deleteboard_members_id": {
      "id": "deleteboard_members_id",
      "method": "DELETE",
      "path": "/board-members/{id}/",
      "tag": "Organisation",
      "summary": "Remove a board member",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getbulletins": {
      "id": "getbulletins",
      "method": "GET",
      "path": "/bulletins/",
      "tag": "Organisation",
      "summary": "Building announcement board",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postbulletins": {
      "id": "postbulletins",
      "method": "POST",
      "path": "/bulletins/",
      "tag": "Organisation",
      "summary": "Post an announcement",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "address": {
              "type": "string"
            },
            "all_units": {
              "type": "boolean"
            },
            "apartment_id": {
              "type": "string",
              "format": "uuid"
            },
            "audience": {
              "type": "string"
            },
            "body": {
              "type": "string"
            },
            "can_manage": {
              "type": "boolean"
            },
            "channel": {
              "type": "string"
            },
            "city": {
              "type": "string"
            },
            "full_name": {
              "type": "string"
            },
            "is_24h": {
              "type": "boolean"
            },
            "is_pinned": {
              "type": "boolean"
            },
            "name": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "seat": {
              "type": "string"
            },
            "sort_order": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_ids": {
              "type": "array",
              "itemsType": "string"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putbulletins_id": {
      "id": "putbulletins_id",
      "method": "PUT",
      "path": "/bulletins/{id}/",
      "tag": "Organisation",
      "summary": "Update an announcement",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "address": {
              "type": "string"
            },
            "all_units": {
              "type": "boolean"
            },
            "apartment_id": {
              "type": "string",
              "format": "uuid"
            },
            "audience": {
              "type": "string"
            },
            "body": {
              "type": "string"
            },
            "can_manage": {
              "type": "boolean"
            },
            "channel": {
              "type": "string"
            },
            "city": {
              "type": "string"
            },
            "full_name": {
              "type": "string"
            },
            "is_24h": {
              "type": "boolean"
            },
            "is_pinned": {
              "type": "boolean"
            },
            "name": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "seat": {
              "type": "string"
            },
            "sort_order": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_ids": {
              "type": "array",
              "itemsType": "string"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deletebulletins_id": {
      "id": "deletebulletins_id",
      "method": "DELETE",
      "path": "/bulletins/{id}/",
      "tag": "Organisation",
      "summary": "Soft-delete an announcement",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getcomplexes": {
      "id": "getcomplexes",
      "method": "GET",
      "path": "/complexes/",
      "tag": "Organisation",
      "summary": "List complexes the user manages",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postcomplexes": {
      "id": "postcomplexes",
      "method": "POST",
      "path": "/complexes/",
      "tag": "Organisation",
      "summary": "Create a multi-block complex",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "address": {
              "type": "string"
            },
            "all_units": {
              "type": "boolean"
            },
            "apartment_id": {
              "type": "string",
              "format": "uuid"
            },
            "audience": {
              "type": "string"
            },
            "body": {
              "type": "string"
            },
            "can_manage": {
              "type": "boolean"
            },
            "channel": {
              "type": "string"
            },
            "city": {
              "type": "string"
            },
            "full_name": {
              "type": "string"
            },
            "is_24h": {
              "type": "boolean"
            },
            "is_pinned": {
              "type": "boolean"
            },
            "name": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "seat": {
              "type": "string"
            },
            "sort_order": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_ids": {
              "type": "array",
              "itemsType": "string"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putcomplexes_complex_id": {
      "id": "putcomplexes_complex_id",
      "method": "PUT",
      "path": "/complexes/{complex_id}/",
      "tag": "Organisation",
      "summary": "Update a complex",
      "security": true,
      "pathParams": [
        {
          "name": "complex_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "address": {
              "type": "string"
            },
            "all_units": {
              "type": "boolean"
            },
            "apartment_id": {
              "type": "string",
              "format": "uuid"
            },
            "audience": {
              "type": "string"
            },
            "body": {
              "type": "string"
            },
            "can_manage": {
              "type": "boolean"
            },
            "channel": {
              "type": "string"
            },
            "city": {
              "type": "string"
            },
            "full_name": {
              "type": "string"
            },
            "is_24h": {
              "type": "boolean"
            },
            "is_pinned": {
              "type": "boolean"
            },
            "name": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "seat": {
              "type": "string"
            },
            "sort_order": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_ids": {
              "type": "array",
              "itemsType": "string"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deletecomplexes_complex_id": {
      "id": "deletecomplexes_complex_id",
      "method": "DELETE",
      "path": "/complexes/{complex_id}/",
      "tag": "Organisation",
      "summary": "Soft-delete a complex",
      "security": true,
      "pathParams": [
        {
          "name": "complex_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postcomplexes_complex_id_blocks": {
      "id": "postcomplexes_complex_id_blocks",
      "method": "POST",
      "path": "/complexes/{complex_id}/blocks/",
      "tag": "Organisation",
      "summary": "Attach an apartment as a block",
      "security": true,
      "pathParams": [
        {
          "name": "complex_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "address": {
              "type": "string"
            },
            "all_units": {
              "type": "boolean"
            },
            "apartment_id": {
              "type": "string",
              "format": "uuid"
            },
            "audience": {
              "type": "string"
            },
            "body": {
              "type": "string"
            },
            "can_manage": {
              "type": "boolean"
            },
            "channel": {
              "type": "string"
            },
            "city": {
              "type": "string"
            },
            "full_name": {
              "type": "string"
            },
            "is_24h": {
              "type": "boolean"
            },
            "is_pinned": {
              "type": "boolean"
            },
            "name": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "seat": {
              "type": "string"
            },
            "sort_order": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_ids": {
              "type": "array",
              "itemsType": "string"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deletecomplexes_complex_id_blocks_block_id": {
      "id": "deletecomplexes_complex_id_blocks_block_id",
      "method": "DELETE",
      "path": "/complexes/{complex_id}/blocks/{block_id}/",
      "tag": "Organisation",
      "summary": "Detach a block",
      "security": true,
      "pathParams": [
        {
          "name": "complex_id",
          "required": true,
          "type": "string"
        },
        {
          "name": "block_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getdocuments": {
      "id": "getdocuments",
      "method": "GET",
      "path": "/documents/",
      "tag": "Building life",
      "summary": "List building documents",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postdocuments": {
      "id": "postdocuments",
      "method": "POST",
      "path": "/documents/",
      "tag": "Building life",
      "summary": "Upload a building document",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "agenda": {
              "type": "string"
            },
            "attendances": {
              "type": "array",
              "itemsType": "string"
            },
            "carrier": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "full_name": {
              "type": "string"
            },
            "happened_on": {
              "type": "string",
              "format": "date"
            },
            "kind": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "meter_type": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "national_id": {
              "type": "string",
              "format": "uuid"
            },
            "note": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "purpose": {
              "type": "string"
            },
            "read_on": {
              "type": "string",
              "format": "date"
            },
            "received_by": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "shift": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "value": {
              "type": "string"
            },
            "vehicle_plate": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deletedocuments_id": {
      "id": "deletedocuments_id",
      "method": "DELETE",
      "path": "/documents/{id}/",
      "tag": "Building life",
      "summary": "Soft-delete a document",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getemergency_contacts": {
      "id": "getemergency_contacts",
      "method": "GET",
      "path": "/emergency-contacts/",
      "tag": "Organisation",
      "summary": "List emergency contacts",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postemergency_contacts": {
      "id": "postemergency_contacts",
      "method": "POST",
      "path": "/emergency-contacts/",
      "tag": "Organisation",
      "summary": "Add an emergency contact",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "address": {
              "type": "string"
            },
            "all_units": {
              "type": "boolean"
            },
            "apartment_id": {
              "type": "string",
              "format": "uuid"
            },
            "audience": {
              "type": "string"
            },
            "body": {
              "type": "string"
            },
            "can_manage": {
              "type": "boolean"
            },
            "channel": {
              "type": "string"
            },
            "city": {
              "type": "string"
            },
            "full_name": {
              "type": "string"
            },
            "is_24h": {
              "type": "boolean"
            },
            "is_pinned": {
              "type": "boolean"
            },
            "name": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "seat": {
              "type": "string"
            },
            "sort_order": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_ids": {
              "type": "array",
              "itemsType": "string"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putemergency_contacts_id": {
      "id": "putemergency_contacts_id",
      "method": "PUT",
      "path": "/emergency-contacts/{id}/",
      "tag": "Organisation",
      "summary": "Update an emergency contact",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "address": {
              "type": "string"
            },
            "all_units": {
              "type": "boolean"
            },
            "apartment_id": {
              "type": "string",
              "format": "uuid"
            },
            "audience": {
              "type": "string"
            },
            "body": {
              "type": "string"
            },
            "can_manage": {
              "type": "boolean"
            },
            "channel": {
              "type": "string"
            },
            "city": {
              "type": "string"
            },
            "full_name": {
              "type": "string"
            },
            "is_24h": {
              "type": "boolean"
            },
            "is_pinned": {
              "type": "boolean"
            },
            "name": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "seat": {
              "type": "string"
            },
            "sort_order": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_ids": {
              "type": "array",
              "itemsType": "string"
            },
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deleteemergency_contacts_id": {
      "id": "deleteemergency_contacts_id",
      "method": "DELETE",
      "path": "/emergency-contacts/{id}/",
      "tag": "Organisation",
      "summary": "Remove an emergency contact",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getinvoice_dispatches": {
      "id": "getinvoice_dispatches",
      "method": "GET",
      "path": "/invoice-dispatches/",
      "tag": "Charge policies",
      "summary": "List invoice dispatches",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "limit",
          "required": false,
          "type": "integer",
          "default": 20,
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "items"
      },
      "ws": false
    },
    "postinvoice_dispatches": {
      "id": "postinvoice_dispatches",
      "method": "POST",
      "path": "/invoice-dispatches/",
      "tag": "Charge policies",
      "summary": "SMS / in-app invoice reminder",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "account_holder": {
              "type": "string"
            },
            "amount": {
              "type": "number"
            },
            "bank_name": {
              "type": "string"
            },
            "charge_type": {
              "type": "string"
            },
            "ends_on": {
              "type": "string",
              "format": "date"
            },
            "iban": {
              "type": "string"
            },
            "owner_share_percent": {
              "type": "number"
            },
            "payer": {
              "type": "string"
            },
            "starts_on": {
              "type": "string",
              "format": "date"
            },
            "status": {
              "type": "string"
            },
            "unit": {
              "type": "string",
              "format": "uuid"
            },
            "unit_charge_id": {
              "type": "string",
              "format": "uuid"
            },
            "vacant_payer": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getcharges": {
      "id": "getcharges",
      "method": "GET",
      "path": "/charges/",
      "tag": "Charges",
      "summary": "List charges",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postcharges": {
      "id": "postcharges",
      "method": "POST",
      "path": "/charges/",
      "tag": "Charges",
      "summary": "Create a charge",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "apartment_charge": {
              "type": "string",
              "format": "uuid"
            },
            "charge": {
              "type": "string",
              "format": "uuid"
            },
            "charge_coefficient": {
              "type": "string"
            },
            "coefficient_type": {
              "type": "string"
            },
            "created_at": {
              "type": "string",
              "format": "date-time"
            },
            "days_after_deadline": {
              "type": "number"
            },
            "description": {
              "type": "string"
            },
            "due_date": {
              "type": "string",
              "format": "date"
            },
            "include_all_units": {
              "type": "boolean"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_recurring": {
              "type": "boolean"
            },
            "late_penalty_fixed_amount": {
              "type": "number"
            },
            "late_penalty_percentage": {
              "type": "number"
            },
            "late_penalty_type": {
              "type": "string"
            },
            "payment_deadline_days": {
              "type": "string"
            },
            "repeat_frequency": {
              "type": "string"
            },
            "selected_units": {
              "type": "array",
              "itemsType": "string"
            },
            "title": {
              "type": "string"
            },
            "total_amount": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getcharges_search": {
      "id": "getcharges_search",
      "method": "GET",
      "path": "/charges/search/",
      "tag": "Charges",
      "summary": "Search charges",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        },
        {
          "name": "q",
          "required": false,
          "type": "string",
          "description": "عبارت جست‌وجو"
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "postcharges_settings": {
      "id": "postcharges_settings",
      "method": "POST",
      "path": "/charges/settings/",
      "tag": "Charges",
      "summary": "Create a charge's financial setting",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "apartment_charge": {
              "type": "string",
              "format": "uuid"
            },
            "charge": {
              "type": "string",
              "format": "uuid"
            },
            "charge_coefficient": {
              "type": "string"
            },
            "coefficient_type": {
              "type": "string"
            },
            "created_at": {
              "type": "string",
              "format": "date-time"
            },
            "days_after_deadline": {
              "type": "number"
            },
            "description": {
              "type": "string"
            },
            "due_date": {
              "type": "string",
              "format": "date"
            },
            "include_all_units": {
              "type": "boolean"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_recurring": {
              "type": "boolean"
            },
            "late_penalty_fixed_amount": {
              "type": "number"
            },
            "late_penalty_percentage": {
              "type": "number"
            },
            "late_penalty_type": {
              "type": "string"
            },
            "payment_deadline_days": {
              "type": "string"
            },
            "repeat_frequency": {
              "type": "string"
            },
            "selected_units": {
              "type": "array",
              "itemsType": "string"
            },
            "title": {
              "type": "string"
            },
            "total_amount": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getcharges_units": {
      "id": "getcharges_units",
      "method": "GET",
      "path": "/charges/units/",
      "tag": "Charges",
      "summary": "List charge categories and units",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getcharges_id": {
      "id": "getcharges_id",
      "method": "GET",
      "path": "/charges/{id}/",
      "tag": "Charges",
      "summary": "Get a charge",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putcharges_id": {
      "id": "putcharges_id",
      "method": "PUT",
      "path": "/charges/{id}/",
      "tag": "Charges",
      "summary": "Update a charge",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "apartment_charge": {
              "type": "string",
              "format": "uuid"
            },
            "charge": {
              "type": "string",
              "format": "uuid"
            },
            "charge_coefficient": {
              "type": "string"
            },
            "coefficient_type": {
              "type": "string"
            },
            "created_at": {
              "type": "string",
              "format": "date-time"
            },
            "days_after_deadline": {
              "type": "number"
            },
            "description": {
              "type": "string"
            },
            "due_date": {
              "type": "string",
              "format": "date"
            },
            "include_all_units": {
              "type": "boolean"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_recurring": {
              "type": "boolean"
            },
            "late_penalty_fixed_amount": {
              "type": "number"
            },
            "late_penalty_percentage": {
              "type": "number"
            },
            "late_penalty_type": {
              "type": "string"
            },
            "payment_deadline_days": {
              "type": "string"
            },
            "repeat_frequency": {
              "type": "string"
            },
            "selected_units": {
              "type": "array",
              "itemsType": "string"
            },
            "title": {
              "type": "string"
            },
            "total_amount": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deletecharges_id": {
      "id": "deletecharges_id",
      "method": "DELETE",
      "path": "/charges/{id}/",
      "tag": "Charges",
      "summary": "Delete a charge",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getcharges_id_distributions": {
      "id": "getcharges_id_distributions",
      "method": "GET",
      "path": "/charges/{id}/distributions/",
      "tag": "Charges",
      "summary": "List a charge's distributions",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getcharges_id_settings": {
      "id": "getcharges_id_settings",
      "method": "GET",
      "path": "/charges/{id}/settings/",
      "tag": "Charges",
      "summary": "Get a charge's financial setting",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putcharges_id_settings": {
      "id": "putcharges_id_settings",
      "method": "PUT",
      "path": "/charges/{id}/settings/",
      "tag": "Charges",
      "summary": "Update a charge's financial setting",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "apartment_charge": {
              "type": "string",
              "format": "uuid"
            },
            "charge": {
              "type": "string",
              "format": "uuid"
            },
            "charge_coefficient": {
              "type": "string"
            },
            "coefficient_type": {
              "type": "string"
            },
            "created_at": {
              "type": "string",
              "format": "date-time"
            },
            "days_after_deadline": {
              "type": "number"
            },
            "description": {
              "type": "string"
            },
            "due_date": {
              "type": "string",
              "format": "date"
            },
            "include_all_units": {
              "type": "boolean"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_recurring": {
              "type": "boolean"
            },
            "late_penalty_fixed_amount": {
              "type": "number"
            },
            "late_penalty_percentage": {
              "type": "number"
            },
            "late_penalty_type": {
              "type": "string"
            },
            "payment_deadline_days": {
              "type": "string"
            },
            "repeat_frequency": {
              "type": "string"
            },
            "selected_units": {
              "type": "array",
              "itemsType": "string"
            },
            "title": {
              "type": "string"
            },
            "total_amount": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "patchcharges_id_settings": {
      "id": "patchcharges_id_settings",
      "method": "PATCH",
      "path": "/charges/{id}/settings/",
      "tag": "Charges",
      "summary": "Partially update a charge's financial setting",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "apartment_charge": {
              "type": "string",
              "format": "uuid"
            },
            "charge": {
              "type": "string",
              "format": "uuid"
            },
            "charge_coefficient": {
              "type": "string"
            },
            "coefficient_type": {
              "type": "string"
            },
            "created_at": {
              "type": "string",
              "format": "date-time"
            },
            "days_after_deadline": {
              "type": "number"
            },
            "description": {
              "type": "string"
            },
            "due_date": {
              "type": "string",
              "format": "date"
            },
            "include_all_units": {
              "type": "boolean"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_recurring": {
              "type": "boolean"
            },
            "late_penalty_fixed_amount": {
              "type": "number"
            },
            "late_penalty_percentage": {
              "type": "number"
            },
            "late_penalty_type": {
              "type": "string"
            },
            "payment_deadline_days": {
              "type": "string"
            },
            "repeat_frequency": {
              "type": "string"
            },
            "selected_units": {
              "type": "array",
              "itemsType": "string"
            },
            "title": {
              "type": "string"
            },
            "total_amount": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getcharges_id_unit_charges": {
      "id": "getcharges_id_unit_charges",
      "method": "GET",
      "path": "/charges/{id}/unit-charges/",
      "tag": "Charges",
      "summary": "List a charge's unit charges",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postchat_attachments": {
      "id": "postchat_attachments",
      "method": "POST",
      "path": "/chat/attachments/",
      "tag": "Messenger",
      "summary": "Upload a chat attachment",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "multipart/form-data"
        ],
        "json": null,
        "multipart": {
          "type": "object",
          "properties": {
            "room_id": {
              "type": "string",
              "format": "uuid"
            },
            "file": {
              "type": "string",
              "format": "binary"
            }
          },
          "required": [
            "room_id",
            "file"
          ],
          "open": false
        }
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getchat_members": {
      "id": "getchat_members",
      "method": "GET",
      "path": "/chat/members/",
      "tag": "Messenger",
      "summary": "Apartment members you can chat with",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postchat_messages": {
      "id": "postchat_messages",
      "method": "POST",
      "path": "/chat/messages/",
      "tag": "Messenger",
      "summary": "Send a text message over HTTP",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "room_id": {
              "type": "string",
              "format": "uuid"
            },
            "content": {
              "type": "string"
            }
          },
          "required": [
            "room_id",
            "content"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deletechat_messages": {
      "id": "deletechat_messages",
      "method": "DELETE",
      "path": "/chat/messages/",
      "tag": "Messenger",
      "summary": "Soft-delete my messages in a room",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": false,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "message_ids": {
              "type": "array",
              "itemsType": "string"
            }
          },
          "required": [
            "message_ids"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getchat_rooms": {
      "id": "getchat_rooms",
      "method": "GET",
      "path": "/chat/rooms/",
      "tag": "Messenger",
      "summary": "List my chat rooms",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postchat_rooms_groups": {
      "id": "postchat_rooms_groups",
      "method": "POST",
      "path": "/chat/rooms/groups/",
      "tag": "Messenger",
      "summary": "Create a building group chat",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "name": {
              "type": "string"
            },
            "apartment_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [
            "name"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getchat_rooms_groups_status": {
      "id": "getchat_rooms_groups_status",
      "method": "GET",
      "path": "/chat/rooms/groups/status/",
      "tag": "Messenger",
      "summary": "Does this manager already have a group in the active apartment?",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getchat_rooms_inbox": {
      "id": "getchat_rooms_inbox",
      "method": "GET",
      "path": "/chat/rooms/inbox/",
      "tag": "Messenger",
      "summary": "Inbox for the active apartment",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postchat_rooms_private": {
      "id": "postchat_rooms_private",
      "method": "POST",
      "path": "/chat/rooms/private/",
      "tag": "Messenger",
      "summary": "Create or reuse a private chat",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "user_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [
            "user_id"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deletechat_rooms_private": {
      "id": "deletechat_rooms_private",
      "method": "DELETE",
      "path": "/chat/rooms/private/",
      "tag": "Messenger",
      "summary": "Soft-delete a private chat with a user",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": false,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "room_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [
            "room_id"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getchat_rooms_id": {
      "id": "getchat_rooms_id",
      "method": "GET",
      "path": "/chat/rooms/{id}/",
      "tag": "Messenger",
      "summary": "Room detail",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deletechat_rooms_id": {
      "id": "deletechat_rooms_id",
      "method": "DELETE",
      "path": "/chat/rooms/{id}/",
      "tag": "Messenger",
      "summary": "Soft-delete a group chat",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getchat_rooms_id_info": {
      "id": "getchat_rooms_id_info",
      "method": "GET",
      "path": "/chat/rooms/{id}/info/",
      "tag": "Messenger",
      "summary": "Compact room info",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getchat_rooms_id_messages": {
      "id": "getchat_rooms_id_messages",
      "method": "GET",
      "path": "/chat/rooms/{id}/messages/",
      "tag": "Messenger",
      "summary": "HTTP message history",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getchat_rooms_id_private": {
      "id": "getchat_rooms_id_private",
      "method": "GET",
      "path": "/chat/rooms/{id}/private/",
      "tag": "Messenger",
      "summary": "Private-room detail",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putdistributions_id": {
      "id": "putdistributions_id",
      "method": "PUT",
      "path": "/distributions/{id}/",
      "tag": "Charges",
      "summary": "Update a distribution",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "apartment_charge": {
              "type": "string",
              "format": "uuid"
            },
            "charge": {
              "type": "string",
              "format": "uuid"
            },
            "charge_coefficient": {
              "type": "string"
            },
            "coefficient_type": {
              "type": "string"
            },
            "created_at": {
              "type": "string",
              "format": "date-time"
            },
            "days_after_deadline": {
              "type": "number"
            },
            "description": {
              "type": "string"
            },
            "due_date": {
              "type": "string",
              "format": "date"
            },
            "include_all_units": {
              "type": "boolean"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_recurring": {
              "type": "boolean"
            },
            "late_penalty_fixed_amount": {
              "type": "number"
            },
            "late_penalty_percentage": {
              "type": "number"
            },
            "late_penalty_type": {
              "type": "string"
            },
            "payment_deadline_days": {
              "type": "string"
            },
            "repeat_frequency": {
              "type": "string"
            },
            "selected_units": {
              "type": "array",
              "itemsType": "string"
            },
            "title": {
              "type": "string"
            },
            "total_amount": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getfinancial_items_id": {
      "id": "getfinancial_items_id",
      "method": "GET",
      "path": "/financial-items/{id}/",
      "tag": "Incomes & ledger",
      "summary": "Get a financial item",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putmanager_apartments_apartment_id": {
      "id": "putmanager_apartments_apartment_id",
      "method": "PUT",
      "path": "/manager/apartments/{apartment_id}/",
      "tag": "Manager dashboard",
      "summary": "Update a managed apartment",
      "security": true,
      "pathParams": [
        {
          "name": "apartment_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "address": {
              "type": "string"
            },
            "area": {
              "type": "number"
            },
            "details": {
              "type": "object"
            },
            "first_name": {
              "type": "string"
            },
            "full_name": {
              "type": "string"
            },
            "last_name": {
              "type": "string"
            },
            "mobile": {
              "type": "string"
            },
            "options": {
              "type": "array",
              "itemsType": "string"
            },
            "phone_number": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "send_invitation": {
              "type": "boolean"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deletemanager_apartments_apartment_id": {
      "id": "deletemanager_apartments_apartment_id",
      "method": "DELETE",
      "path": "/manager/apartments/{apartment_id}/",
      "tag": "Manager dashboard",
      "summary": "Delete a managed apartment",
      "security": true,
      "pathParams": [
        {
          "name": "apartment_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getmanager_dashboard": {
      "id": "getmanager_dashboard",
      "method": "GET",
      "path": "/manager/dashboard/",
      "tag": "Manager dashboard",
      "summary": "Manager dashboard for the active building",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getmanager_notifications": {
      "id": "getmanager_notifications",
      "method": "GET",
      "path": "/manager/notifications/",
      "tag": "Manager dashboard",
      "summary": "List building notifications for managers",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getmanager_roles": {
      "id": "getmanager_roles",
      "method": "GET",
      "path": "/manager/roles/",
      "tag": "Manager dashboard",
      "summary": "List unit roles for my buildings",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "putmanager_roles": {
      "id": "putmanager_roles",
      "method": "PUT",
      "path": "/manager/roles/",
      "tag": "Manager dashboard",
      "summary": "Update a unit's resident info",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "address": {
              "type": "string"
            },
            "area": {
              "type": "number"
            },
            "details": {
              "type": "object"
            },
            "first_name": {
              "type": "string"
            },
            "full_name": {
              "type": "string"
            },
            "last_name": {
              "type": "string"
            },
            "mobile": {
              "type": "string"
            },
            "options": {
              "type": "array",
              "itemsType": "string"
            },
            "phone_number": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "send_invitation": {
              "type": "boolean"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postmanager_transfer": {
      "id": "postmanager_transfer",
      "method": "POST",
      "path": "/manager/transfer/",
      "tag": "Manager dashboard",
      "summary": "Transfer building management to another user",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "address": {
              "type": "string"
            },
            "area": {
              "type": "number"
            },
            "details": {
              "type": "object"
            },
            "first_name": {
              "type": "string"
            },
            "full_name": {
              "type": "string"
            },
            "last_name": {
              "type": "string"
            },
            "mobile": {
              "type": "string"
            },
            "options": {
              "type": "array",
              "itemsType": "string"
            },
            "phone_number": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "send_invitation": {
              "type": "boolean"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getmanager_units": {
      "id": "getmanager_units",
      "method": "GET",
      "path": "/manager/units/",
      "tag": "Manager dashboard",
      "summary": "List managed units",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getmanager_units_summary": {
      "id": "getmanager_units_summary",
      "method": "GET",
      "path": "/manager/units/summary/",
      "tag": "Manager dashboard",
      "summary": "Summary of managed units with owners and tenants",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getmanager_units_unit_id": {
      "id": "getmanager_units_unit_id",
      "method": "GET",
      "path": "/manager/units/{unit_id}/",
      "tag": "Manager dashboard",
      "summary": "Get a managed unit's details",
      "security": true,
      "pathParams": [
        {
          "name": "unit_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putmanager_units_unit_id": {
      "id": "putmanager_units_unit_id",
      "method": "PUT",
      "path": "/manager/units/{unit_id}/",
      "tag": "Manager dashboard",
      "summary": "Update a unit's resident info",
      "security": true,
      "pathParams": [
        {
          "name": "unit_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "address": {
              "type": "string"
            },
            "area": {
              "type": "number"
            },
            "details": {
              "type": "object"
            },
            "first_name": {
              "type": "string"
            },
            "full_name": {
              "type": "string"
            },
            "last_name": {
              "type": "string"
            },
            "mobile": {
              "type": "string"
            },
            "options": {
              "type": "array",
              "itemsType": "string"
            },
            "phone_number": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "send_invitation": {
              "type": "boolean"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deletemanager_units_unit_id": {
      "id": "deletemanager_units_unit_id",
      "method": "DELETE",
      "path": "/manager/units/{unit_id}/",
      "tag": "Manager dashboard",
      "summary": "Delete a managed unit",
      "security": true,
      "pathParams": [
        {
          "name": "unit_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getmanager_units_unit_id_charges": {
      "id": "getmanager_units_unit_id_charges",
      "method": "GET",
      "path": "/manager/units/{unit_id}/charges/",
      "tag": "Manager dashboard",
      "summary": "List a unit's bills and charges",
      "security": true,
      "pathParams": [
        {
          "name": "unit_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "postmanager_units_unit_id_invitations": {
      "id": "postmanager_units_unit_id_invitations",
      "method": "POST",
      "path": "/manager/units/{unit_id}/invitations/",
      "tag": "Manager dashboard",
      "summary": "Invite a resident to a unit",
      "security": true,
      "pathParams": [
        {
          "name": "unit_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "address": {
              "type": "string"
            },
            "area": {
              "type": "number"
            },
            "details": {
              "type": "object"
            },
            "first_name": {
              "type": "string"
            },
            "full_name": {
              "type": "string"
            },
            "last_name": {
              "type": "string"
            },
            "mobile": {
              "type": "string"
            },
            "options": {
              "type": "array",
              "itemsType": "string"
            },
            "phone_number": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "send_invitation": {
              "type": "boolean"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getmanager_units_unit_id_transactions": {
      "id": "getmanager_units_unit_id_transactions",
      "method": "GET",
      "path": "/manager/units/{unit_id}/transactions/",
      "tag": "Manager dashboard",
      "summary": "List a unit's payments",
      "security": true,
      "pathParams": [
        {
          "name": "unit_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getnotifications": {
      "id": "getnotifications",
      "method": "GET",
      "path": "/notifications/",
      "tag": "Notifications",
      "summary": "List my notifications",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getnotifications_preferences": {
      "id": "getnotifications_preferences",
      "method": "GET",
      "path": "/notifications/preferences/",
      "tag": "Notifications",
      "summary": "Get my notification preferences",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putnotifications_preferences": {
      "id": "putnotifications_preferences",
      "method": "PUT",
      "path": "/notifications/preferences/",
      "tag": "Notifications",
      "summary": "Update my notification preferences",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {},
          "required": [],
          "open": false,
          "description": "نقشهٔ نوع اعلان → کانال‌ها. کلیدها: bill_issued, payment_reminder, payment_overdue, payment_success, poll_started, poll_ended, management_announcements (internal/notify/create.go). فقط in_app و sms پذیرفته می‌شود.",
          "mapValueProps": {
            "in_app": {
              "type": "boolean"
            },
            "sms": {
              "type": "boolean"
            }
          },
          "mapKeys": [
            "bill_issued",
            "payment_reminder",
            "payment_overdue",
            "payment_success",
            "poll_started",
            "poll_ended",
            "management_announcements"
          ]
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postnotifications_id_read": {
      "id": "postnotifications_id_read",
      "method": "POST",
      "path": "/notifications/{id}/read/",
      "tag": "Notifications",
      "summary": "Mark a notification as read",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {},
          "required": [],
          "open": true,
          "description": "بدنهٔ JSON — جزئیات در README.md"
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getowner_bills": {
      "id": "getowner_bills",
      "method": "GET",
      "path": "/owner/bills/",
      "tag": "Owner dashboard",
      "summary": "List my bills and charges",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getowner_dashboard": {
      "id": "getowner_dashboard",
      "method": "GET",
      "path": "/owner/dashboard/",
      "tag": "Owner dashboard",
      "summary": "Owner dashboard",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getowner_reports_owner": {
      "id": "getowner_reports_owner",
      "method": "GET",
      "path": "/owner/reports/owner/",
      "tag": "Owner dashboard",
      "summary": "My financial report as owner",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getowner_reports_residents": {
      "id": "getowner_reports_residents",
      "method": "GET",
      "path": "/owner/reports/residents/",
      "tag": "Owner dashboard",
      "summary": "Financial report of my residents",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getowner_residents": {
      "id": "getowner_residents",
      "method": "GET",
      "path": "/owner/residents/",
      "tag": "Owner dashboard",
      "summary": "List my residents",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "postowner_residents": {
      "id": "postowner_residents",
      "method": "POST",
      "path": "/owner/residents/",
      "tag": "Owner dashboard",
      "summary": "Add a resident",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "contract_end_date": {
              "type": "string",
              "format": "date"
            },
            "is_active": {
              "type": "boolean"
            },
            "owner_name": {
              "type": "string"
            },
            "owner_phone": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "resident_phone": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putowner_residents_id": {
      "id": "putowner_residents_id",
      "method": "PUT",
      "path": "/owner/residents/{id}/",
      "tag": "Owner dashboard",
      "summary": "Update a resident",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "contract_end_date": {
              "type": "string",
              "format": "date"
            },
            "is_active": {
              "type": "boolean"
            },
            "owner_name": {
              "type": "string"
            },
            "owner_phone": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "resident_phone": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getowner_units": {
      "id": "getowner_units",
      "method": "GET",
      "path": "/owner/units/",
      "tag": "Owner dashboard",
      "summary": "List my units",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getowner_units_management": {
      "id": "getowner_units_management",
      "method": "GET",
      "path": "/owner/units/management/",
      "tag": "Owner dashboard",
      "summary": "List units I own",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getowner_units_management_unit_id": {
      "id": "getowner_units_management_unit_id",
      "method": "GET",
      "path": "/owner/units/management/{unit_id}/",
      "tag": "Owner dashboard",
      "summary": "Get an owned unit",
      "security": true,
      "pathParams": [
        {
          "name": "unit_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putowner_units_unit_id_resident": {
      "id": "putowner_units_unit_id_resident",
      "method": "PUT",
      "path": "/owner/units/{unit_id}/resident/",
      "tag": "Owner dashboard",
      "summary": "Change a unit's resident",
      "security": true,
      "pathParams": [
        {
          "name": "unit_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "contract_end_date": {
              "type": "string",
              "format": "date"
            },
            "is_active": {
              "type": "boolean"
            },
            "owner_name": {
              "type": "string"
            },
            "owner_phone": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "resident_phone": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getpolls": {
      "id": "getpolls",
      "method": "GET",
      "path": "/polls/",
      "tag": "Polls",
      "summary": "List polls",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "postpolls": {
      "id": "postpolls",
      "method": "POST",
      "path": "/polls/",
      "tag": "Polls",
      "summary": "Create a poll",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "allow_change_vote": {
              "type": "boolean"
            },
            "audience_type": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "description": {
              "type": "string"
            },
            "end_date": {
              "type": "string",
              "format": "date"
            },
            "is_secret": {
              "type": "boolean"
            },
            "notify_reminder": {
              "type": "boolean"
            },
            "notify_result": {
              "type": "boolean"
            },
            "notify_start": {
              "type": "boolean"
            },
            "option_ids": {
              "type": "array",
              "itemsType": "string"
            },
            "options": {
              "type": "array",
              "itemsType": "string"
            },
            "selected_units": {
              "type": "array",
              "itemsType": "string"
            },
            "start_date": {
              "type": "string",
              "format": "date"
            },
            "title": {
              "type": "string"
            },
            "vote_type": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getpolls_categories": {
      "id": "getpolls_categories",
      "method": "GET",
      "path": "/polls/categories/",
      "tag": "Polls",
      "summary": "List poll categories",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getpolls_units": {
      "id": "getpolls_units",
      "method": "GET",
      "path": "/polls/units/",
      "tag": "Polls",
      "summary": "List units for poll targeting",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getpolls_id": {
      "id": "getpolls_id",
      "method": "GET",
      "path": "/polls/{id}/",
      "tag": "Polls",
      "summary": "Get a poll",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "poll"
      },
      "ws": false
    },
    "putpolls_id": {
      "id": "putpolls_id",
      "method": "PUT",
      "path": "/polls/{id}/",
      "tag": "Polls",
      "summary": "Update a poll and notify the audience.",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "allow_change_vote": {
              "type": "boolean"
            },
            "audience_type": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "description": {
              "type": "string"
            },
            "end_date": {
              "type": "string",
              "format": "date"
            },
            "is_secret": {
              "type": "boolean"
            },
            "notify_reminder": {
              "type": "boolean"
            },
            "notify_result": {
              "type": "boolean"
            },
            "notify_start": {
              "type": "boolean"
            },
            "option_ids": {
              "type": "array",
              "itemsType": "string"
            },
            "options": {
              "type": "array",
              "itemsType": "string"
            },
            "selected_units": {
              "type": "array",
              "itemsType": "string"
            },
            "start_date": {
              "type": "string",
              "format": "date"
            },
            "title": {
              "type": "string"
            },
            "vote_type": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deletepolls_id": {
      "id": "deletepolls_id",
      "method": "DELETE",
      "path": "/polls/{id}/",
      "tag": "Polls",
      "summary": "Delete a poll",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getpolls_id_results": {
      "id": "getpolls_id_results",
      "method": "GET",
      "path": "/polls/{id}/results/",
      "tag": "Polls",
      "summary": "Get a poll's results",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "poll"
      },
      "ws": false
    },
    "postpolls_id_votes": {
      "id": "postpolls_id_votes",
      "method": "POST",
      "path": "/polls/{id}/votes/",
      "tag": "Polls",
      "summary": "Submit vote for a poll.",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "allow_change_vote": {
              "type": "boolean"
            },
            "audience_type": {
              "type": "string"
            },
            "category_id": {
              "type": "string",
              "format": "uuid"
            },
            "description": {
              "type": "string"
            },
            "end_date": {
              "type": "string",
              "format": "date"
            },
            "is_secret": {
              "type": "boolean"
            },
            "notify_reminder": {
              "type": "boolean"
            },
            "notify_result": {
              "type": "boolean"
            },
            "notify_start": {
              "type": "boolean"
            },
            "option_ids": {
              "type": "array",
              "itemsType": "string"
            },
            "options": {
              "type": "array",
              "itemsType": "string"
            },
            "selected_units": {
              "type": "array",
              "itemsType": "string"
            },
            "start_date": {
              "type": "string",
              "format": "date"
            },
            "title": {
              "type": "string"
            },
            "vote_type": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getreports_financial": {
      "id": "getreports_financial",
      "method": "GET",
      "path": "/reports/financial/",
      "tag": "Reports",
      "summary": "Financial overview of the active building",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getreports_occupancy": {
      "id": "getreports_occupancy",
      "method": "GET",
      "path": "/reports/occupancy/",
      "tag": "Reports",
      "summary": "Occupancy report of the active building",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getresident_bills": {
      "id": "getresident_bills",
      "method": "GET",
      "path": "/resident/bills/",
      "tag": "Resident dashboard",
      "summary": "List my bills and charges",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getresident_bills_id": {
      "id": "getresident_bills_id",
      "method": "GET",
      "path": "/resident/bills/{id}/",
      "tag": "Resident dashboard",
      "summary": "Get one of my bills",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getresident_dashboard": {
      "id": "getresident_dashboard",
      "method": "GET",
      "path": "/resident/dashboard/",
      "tag": "Resident dashboard",
      "summary": "Resident dashboard",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getresident_history": {
      "id": "getresident_history",
      "method": "GET",
      "path": "/resident/history/",
      "tag": "Resident dashboard",
      "summary": "My payment history",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getroles": {
      "id": "getroles",
      "method": "GET",
      "path": "/roles/",
      "tag": "Users",
      "summary": "List roles",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postroles": {
      "id": "postroles",
      "method": "POST",
      "path": "/roles/",
      "tag": "Users",
      "summary": "Create a role",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "name": {
              "type": "string"
            },
            "description": {
              "type": "string"
            }
          },
          "required": [
            "name"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getrules": {
      "id": "getrules",
      "method": "GET",
      "path": "/rules/",
      "tag": "Rules",
      "summary": "List building rules",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postrules": {
      "id": "postrules",
      "method": "POST",
      "path": "/rules/",
      "tag": "Rules",
      "summary": "Create a building rule",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "description": {
              "type": "string"
            },
            "title": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getrules_id": {
      "id": "getrules_id",
      "method": "GET",
      "path": "/rules/{id}/",
      "tag": "Rules",
      "summary": "Get a building rule",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putrules_id": {
      "id": "putrules_id",
      "method": "PUT",
      "path": "/rules/{id}/",
      "tag": "Rules",
      "summary": "Update a building rule",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "description": {
              "type": "string"
            },
            "title": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "deleterules_id": {
      "id": "deleterules_id",
      "method": "DELETE",
      "path": "/rules/{id}/",
      "tag": "Rules",
      "summary": "Delete a building rule",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getsearch": {
      "id": "getsearch",
      "method": "GET",
      "path": "/search/",
      "tag": "Search",
      "summary": "Search units, bills, charges and services",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "q",
          "required": true,
          "type": "string",
          "description": "عبارت جست‌وجو"
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getsettings_distributions": {
      "id": "getsettings_distributions",
      "method": "GET",
      "path": "/settings/distributions/",
      "tag": "Finance settings",
      "summary": "List per-unit distribution coefficients",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getsettings_distributions_unit_id": {
      "id": "getsettings_distributions_unit_id",
      "method": "GET",
      "path": "/settings/distributions/{unit_id}/",
      "tag": "Finance settings",
      "summary": "Get a unit's distribution setting",
      "security": true,
      "pathParams": [
        {
          "name": "unit_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putsettings_distributions_unit_id": {
      "id": "putsettings_distributions_unit_id",
      "method": "PUT",
      "path": "/settings/distributions/{unit_id}/",
      "tag": "Finance settings",
      "summary": "Update a unit's distribution setting",
      "security": true,
      "pathParams": [
        {
          "name": "unit_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "apartment_charge": {
              "type": "string",
              "format": "uuid"
            },
            "charge": {
              "type": "string",
              "format": "uuid"
            },
            "charge_coefficient": {
              "type": "string"
            },
            "coefficient_type": {
              "type": "string"
            },
            "created_at": {
              "type": "string",
              "format": "date-time"
            },
            "days_after_deadline": {
              "type": "number"
            },
            "description": {
              "type": "string"
            },
            "due_date": {
              "type": "string",
              "format": "date"
            },
            "include_all_units": {
              "type": "boolean"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_recurring": {
              "type": "boolean"
            },
            "late_penalty_fixed_amount": {
              "type": "number"
            },
            "late_penalty_percentage": {
              "type": "number"
            },
            "late_penalty_type": {
              "type": "string"
            },
            "payment_deadline_days": {
              "type": "string"
            },
            "repeat_frequency": {
              "type": "string"
            },
            "selected_units": {
              "type": "array",
              "itemsType": "string"
            },
            "title": {
              "type": "string"
            },
            "total_amount": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getsettings_late_fees": {
      "id": "getsettings_late_fees",
      "method": "GET",
      "path": "/settings/late-fees/",
      "tag": "Finance settings",
      "summary": "Get late fee settings",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putsettings_late_fees": {
      "id": "putsettings_late_fees",
      "method": "PUT",
      "path": "/settings/late-fees/",
      "tag": "Finance settings",
      "summary": "Update late fee settings",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "apartment_charge": {
              "type": "string",
              "format": "uuid"
            },
            "charge": {
              "type": "string",
              "format": "uuid"
            },
            "charge_coefficient": {
              "type": "string"
            },
            "coefficient_type": {
              "type": "string"
            },
            "created_at": {
              "type": "string",
              "format": "date-time"
            },
            "days_after_deadline": {
              "type": "number"
            },
            "description": {
              "type": "string"
            },
            "due_date": {
              "type": "string",
              "format": "date"
            },
            "include_all_units": {
              "type": "boolean"
            },
            "is_active": {
              "type": "boolean"
            },
            "is_recurring": {
              "type": "boolean"
            },
            "late_penalty_fixed_amount": {
              "type": "number"
            },
            "late_penalty_percentage": {
              "type": "number"
            },
            "late_penalty_type": {
              "type": "string"
            },
            "payment_deadline_days": {
              "type": "string"
            },
            "repeat_frequency": {
              "type": "string"
            },
            "selected_units": {
              "type": "array",
              "itemsType": "string"
            },
            "title": {
              "type": "string"
            },
            "total_amount": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postunits_notifications": {
      "id": "postunits_notifications",
      "method": "POST",
      "path": "/units/notifications/",
      "tag": "Units",
      "summary": "Send a notification to units",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "agenda": {
              "type": "string"
            },
            "attendances": {
              "type": "array",
              "itemsType": "string"
            },
            "carrier": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "checklist": {
              "type": "array",
              "itemsType": "string"
            },
            "code": {
              "type": "string"
            },
            "contract_end_date": {
              "type": "string",
              "format": "date"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "error": {
              "type": "string"
            },
            "full_name": {
              "type": "string"
            },
            "happened_on": {
              "type": "string",
              "format": "date"
            },
            "is_active": {
              "type": "boolean"
            },
            "kind": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "meter_type": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "national_id": {
              "type": "string",
              "format": "uuid"
            },
            "note": {
              "type": "string"
            },
            "owner_name": {
              "type": "string"
            },
            "owner_phone": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "purpose": {
              "type": "string"
            },
            "read_on": {
              "type": "string",
              "format": "date"
            },
            "received_by": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "resident_phone": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "shift": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_ids": {
              "type": "array",
              "itemsType": "string"
            },
            "value": {
              "type": "string"
            },
            "vehicle_plate": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getunits_unit_id": {
      "id": "getunits_unit_id",
      "method": "GET",
      "path": "/units/{unit_id}/",
      "tag": "Units",
      "summary": "Get a unit with full details",
      "security": true,
      "pathParams": [
        {
          "name": "unit_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putunits_unit_id": {
      "id": "putunits_unit_id",
      "method": "PUT",
      "path": "/units/{unit_id}/",
      "tag": "Units",
      "summary": "Update a unit with full details",
      "security": true,
      "pathParams": [
        {
          "name": "unit_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "agenda": {
              "type": "string"
            },
            "attendances": {
              "type": "array",
              "itemsType": "string"
            },
            "carrier": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "checklist": {
              "type": "array",
              "itemsType": "string"
            },
            "code": {
              "type": "string"
            },
            "contract_end_date": {
              "type": "string",
              "format": "date"
            },
            "description": {
              "type": "string"
            },
            "ends_at": {
              "type": "string",
              "format": "date-time"
            },
            "error": {
              "type": "string"
            },
            "full_name": {
              "type": "string"
            },
            "happened_on": {
              "type": "string",
              "format": "date"
            },
            "is_active": {
              "type": "boolean"
            },
            "kind": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "meter_type": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "national_id": {
              "type": "string",
              "format": "uuid"
            },
            "note": {
              "type": "string"
            },
            "owner_name": {
              "type": "string"
            },
            "owner_phone": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "purpose": {
              "type": "string"
            },
            "read_on": {
              "type": "string",
              "format": "date"
            },
            "received_by": {
              "type": "string"
            },
            "resident_name": {
              "type": "string"
            },
            "resident_phone": {
              "type": "string"
            },
            "role": {
              "type": "string"
            },
            "shift": {
              "type": "string"
            },
            "starts_at": {
              "type": "string",
              "format": "date-time"
            },
            "status": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "tracking_code": {
              "type": "string"
            },
            "unit_id": {
              "type": "string",
              "format": "uuid"
            },
            "unit_ids": {
              "type": "array",
              "itemsType": "string"
            },
            "value": {
              "type": "string"
            },
            "vehicle_plate": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getusers_me": {
      "id": "getusers_me",
      "method": "GET",
      "path": "/users/me/",
      "tag": "Users",
      "summary": "Get my account and active role",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "user"
      },
      "ws": false
    },
    "putusers_me_password": {
      "id": "putusers_me_password",
      "method": "PUT",
      "path": "/users/me/password/",
      "tag": "Users",
      "summary": "Change my password",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "password": {
              "type": "string"
            }
          },
          "required": [
            "password"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getusers_me_profile": {
      "id": "getusers_me_profile",
      "method": "GET",
      "path": "/users/me/profile/",
      "tag": "Users",
      "summary": "Get my profile",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "putusers_me_profile": {
      "id": "putusers_me_profile",
      "method": "PUT",
      "path": "/users/me/profile/",
      "tag": "Users",
      "summary": "Update my profile",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json",
          "multipart/form-data"
        ],
        "json": {
          "type": "object",
          "properties": {
            "first_name": {
              "type": "string"
            },
            "last_name": {
              "type": "string"
            },
            "phone_number": {
              "type": "string"
            },
            "avatar": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": {
          "type": "object",
          "properties": {
            "first_name": {
              "type": "string"
            },
            "last_name": {
              "type": "string"
            },
            "avatar": {
              "type": "string",
              "format": "binary"
            }
          },
          "required": [],
          "open": false
        }
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getusers_uid_roles": {
      "id": "getusers_uid_roles",
      "method": "GET",
      "path": "/users/{uid}/roles/",
      "tag": "Users",
      "summary": "List a user's roles",
      "security": true,
      "pathParams": [
        {
          "name": "uid",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postusers_uid_roles": {
      "id": "postusers_uid_roles",
      "method": "POST",
      "path": "/users/{uid}/roles/",
      "tag": "Users",
      "summary": "Assign a role to a user",
      "security": true,
      "pathParams": [
        {
          "name": "uid",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "role_id": {
              "type": "string",
              "format": "uuid"
            }
          },
          "required": [
            "role_id"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getwallet": {
      "id": "getwallet",
      "method": "GET",
      "path": "/wallet/",
      "tag": "Wallet",
      "summary": "Get my wallet balance",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "walletBalance"
      },
      "ws": false
    },
    "getwallet_chart": {
      "id": "getwallet_chart",
      "method": "GET",
      "path": "/wallet/chart/",
      "tag": "Wallet",
      "summary": "Wallet income and expense chart",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postwallet_payments": {
      "id": "postwallet_payments",
      "method": "POST",
      "path": "/wallet/payments/",
      "tag": "Wallet",
      "summary": "Pay from my wallet",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "amount": {
              "type": "number"
            },
            "description": {
              "type": "string"
            }
          },
          "required": [
            "amount"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getwallet_recipients": {
      "id": "getwallet_recipients",
      "method": "GET",
      "path": "/wallet/recipients/",
      "tag": "Wallet",
      "summary": "List recent transfer recipients",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postwallet_topups": {
      "id": "postwallet_topups",
      "method": "POST",
      "path": "/wallet/topups/",
      "tag": "Wallet",
      "summary": "Start a wallet top-up",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "amount": {
              "type": "number"
            },
            "description": {
              "type": "string"
            }
          },
          "required": [
            "amount"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getwallet_topups_callback": {
      "id": "getwallet_topups_callback",
      "method": "GET",
      "path": "/wallet/topups/callback/",
      "tag": "Wallet",
      "summary": "Confirm a wallet top-up after redirect",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "postwallet_topups_callback": {
      "id": "postwallet_topups_callback",
      "method": "POST",
      "path": "/wallet/topups/callback/",
      "tag": "Wallet",
      "summary": "Confirm a wallet top-up via server callback",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "amount": {
              "type": "number"
            },
            "description": {
              "type": "string"
            },
            "target_phone": {
              "type": "string"
            }
          },
          "required": [],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "getwallet_transactions": {
      "id": "getwallet_transactions",
      "method": "GET",
      "path": "/wallet/transactions/",
      "tag": "Wallet",
      "summary": "List wallet transactions",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getwallet_transactions_filters": {
      "id": "getwallet_transactions_filters",
      "method": "GET",
      "path": "/wallet/transactions/filters/",
      "tag": "Wallet",
      "summary": "List wallet transactions by date",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "page",
          "required": false,
          "type": "integer",
          "default": 1,
          "minimum": 1
        },
        {
          "name": "page_size",
          "required": false,
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "drf"
      },
      "ws": false
    },
    "getwallet_transactions_id": {
      "id": "getwallet_transactions_id",
      "method": "GET",
      "path": "/wallet/transactions/{id}/",
      "tag": "Wallet",
      "summary": "Get a transaction receipt",
      "security": true,
      "pathParams": [
        {
          "name": "id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "envelope",
        "dataShape": "walletTransaction"
      },
      "ws": false
    },
    "postwallet_transfers": {
      "id": "postwallet_transfers",
      "method": "POST",
      "path": "/wallet/transfers/",
      "tag": "Wallet",
      "summary": "Transfer wallet credit to another user",
      "security": true,
      "pathParams": [],
      "queryParams": [],
      "body": {
        "required": true,
        "mediaTypes": [
          "application/json"
        ],
        "json": {
          "type": "object",
          "properties": {
            "target_phone": {
              "type": "string"
            },
            "amount": {
              "type": "number"
            },
            "description": {
              "type": "string"
            }
          },
          "required": [
            "target_phone",
            "amount"
          ],
          "open": false
        },
        "multipart": null
      },
      "response": {
        "status": 201,
        "kind": "envelope",
        "dataShape": "generic"
      },
      "ws": false
    },
    "ws_chat_room": {
      "id": "ws_chat_room",
      "method": "GET",
      "path": "/ws/chat/{room_id}/",
      "tag": "Messenger",
      "summary": "کانال WebSocket اتاق چت",
      "security": true,
      "pathParams": [
        {
          "name": "room_id",
          "required": true,
          "type": "string"
        }
      ],
      "queryParams": [
        {
          "name": "token",
          "required": false,
          "type": "string",
          "description": "access JWT (جایگزین هدر Authorization در مرورگر)"
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "empty"
      },
      "ws": true
    },
    "ws_chat_history": {
      "id": "ws_chat_history",
      "method": "GET",
      "path": "/ws/chat/history/",
      "tag": "Messenger",
      "summary": "کانال WebSocket تاریخچه/سایدبار کاربر",
      "security": true,
      "pathParams": [],
      "queryParams": [
        {
          "name": "token",
          "required": false,
          "type": "string"
        }
      ],
      "body": null,
      "response": {
        "status": 200,
        "kind": "empty"
      },
      "ws": true
    },
    "go_healthz": {
      "id": "go_healthz",
      "method": "GET",
      "path": "/go-healthz",
      "tag": "Health",
      "summary": "سلامت go-api از طریق gateway (→ go-api /healthz)",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "health"
      },
      "ws": false
    },
    "gateway_stage": {
      "id": "gateway_stage",
      "method": "GET",
      "path": "/gateway-stage",
      "tag": "Health",
      "summary": "مرحلهٔ gateway (همیشه canary_pct=100 از M29)",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "text"
      },
      "ws": false
    },
    "healthz": {
      "id": "healthz",
      "method": "GET",
      "path": "/healthz",
      "tag": "Health",
      "summary": "liveness go-api (مستقیم روی :8081) / messenger-go (:8080)",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "empty"
      },
      "ws": false
    },
    "readyz": {
      "id": "readyz",
      "method": "GET",
      "path": "/readyz",
      "tag": "Health",
      "summary": "readiness messenger-go (PostgreSQL + Redis)",
      "security": false,
      "pathParams": [],
      "queryParams": [],
      "body": null,
      "response": {
        "status": 200,
        "kind": "empty"
      },
      "ws": false
    }
  }
};
