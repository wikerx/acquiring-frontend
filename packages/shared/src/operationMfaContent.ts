export const actions = {
    MFA_ENABLE: ['为账号启用 MFA', 'Enable MFA'],
    MFA_RESET: ['重置账号 MFA', 'Reset MFA'],
    MFA_UNLOCK: ['解锁账号 MFA', 'Unlock MFA'],
    PASSWORD_RESET: ['重置账号密码', 'Reset password'],
    KEY_VIEW: ['查看', 'View'],
    KEY_COPY: ['复制', 'Copy'],
    KEY_DOWNLOAD: ['下载', 'Download'],
    KEY_INIT: ['首次生成三类商户密钥', 'Initialize merchant credentials'],
    KEY_ROTATE: ['轮换', 'Rotate'],
    KEY_STATUS: ['变更密钥状态', 'Change key status for'],
    JWT_ROTATE: ['轮换 JWT 共享签名密钥', 'Rotate JWT signing secret'],
    PLATFORM_ROTATE: ['轮换平台请求密钥对', 'Rotate platform request key pair'],
    RESPONSE_ROTATE: ['生成新的商户响应密钥对', 'Generate a new merchant response key pair'],
    RESPONSE_UPDATE: ['更新商户响应密钥', 'Update merchant response key'],
} as const;

export type Action = keyof typeof actions;

// 仅用于界面展示。请求、权限和审计仍使用后端定义的原始类型。
const materials = {
    JWT_KEY: {
        name: ['JWT 共享签名密钥', 'JWT signing secret'],
        help: ['商户用此密钥签发 OpenAPI 请求的 JWT，平台用同一密钥验证签名。请仅在商户服务端保存。',
            'The merchant signs OpenAPI request JWTs with this secret. The platform uses the same secret to verify them. Keep it on the merchant server.'],
    },
    PLATFORM_PUBLIC_KEY: {
        name: ['平台请求加密公钥', 'platform public key for requests'],
        help: ['商户用此公钥加密发给平台的请求数据，平台用配对的私钥解密。',
            'The merchant encrypts request data with this public key. The platform decrypts it with the matching private key.'],
    },
    MERCHANT_RESPONSE_PUBLIC_KEY: {
        name: ['商户响应加密公钥', 'merchant public key for responses'],
        help: ['平台用此公钥加密响应和交易结果回调，商户用配对的响应私钥解密。',
            'The platform encrypts responses and transaction callbacks with this public key. The merchant decrypts them with the matching private key.'],
    },
    MERCHANT_RESPONSE_PRIVATE_KEY: {
        name: ['商户响应解密私钥', 'merchant private key for responses'],
        help: ['商户用此私钥解密平台返回的响应和交易结果回调。请仅在商户服务端保存，切勿公开或写入日志。',
            'The merchant uses this private key to decrypt API responses and transaction callbacks. Keep it on the merchant server and out of logs.'],
    },
    MERCHANT_CONFIG: {
        name: ['路径版配置文件', 'file-based SDK configuration'],
        help: ['包含 JWT 共享签名密钥。平台公钥和商户响应私钥通过文件路径引用，请配合完整接入包中的密钥文件使用。',
            'Includes the JWT signing secret and file paths for the public and private keys. Use it with the key files in the full integration package.'],
    },
    MERCHANT_CONFIG_TEXT: {
        name: ['文本版配置文件', 'inline SDK configuration'],
        help: ['文件直接包含 JWT 共享签名密钥、平台请求加密公钥和商户响应解密私钥。请勿公开或提交到代码仓库。',
            'Contains the JWT signing secret, platform public key and merchant private key inline. Keep it private and out of source control.'],
    },
    SDK_KIT: {
        name: ['完整接入包', 'full SDK integration package'],
        help: ['压缩包包含两种配置文件、JWT 共享签名密钥、平台请求加密公钥和商户响应解密私钥。请将文件保存在受限目录。',
            'The ZIP includes both configurations, the JWT signing secret, the platform public key and the merchant private key. Store it in a restricted folder.'],
    },
    PLATFORM_PAYLOAD_KEY: {
        name: ['平台请求密钥对', 'platform request key pair'],
        help: ['商户用平台公钥加密请求，平台用配对的私钥解密。变更前请与商户确认请求加密配置。',
            'The merchant encrypts requests with the platform public key. Check the merchant’s configuration before changing this pair.'],
    },
    MERCHANT_RESPONSE_KEY: {
        name: ['商户响应密钥对', 'merchant response key pair'],
        help: ['平台用公钥加密响应和交易结果回调，商户用私钥解密。变更前请确认商户端已准备好切换。',
            'This pair protects responses and transaction callbacks. Confirm the merchant is ready to switch keys before proceeding.'],
    },
} as const;

type Material = keyof typeof materials;

function knownMaterial(value: unknown): value is Material {
    return typeof value === 'string' && Object.hasOwn(materials, value);
}

export function integrationMaterialName(type: unknown, locale: string) {
    const en = locale.toLowerCase().startsWith('en');
    if (!knownMaterial(type)) return en ? 'integration material' : '接入材料';
    return materials[type].name[en ? 1 : 0];
}

/** 启停和轮换作用于整对 RSA 密钥，不能把接口入参误写成只影响单个公钥或私钥。 */
function materialForAction(action: Action, type: unknown): Material | undefined {
    if (action === 'JWT_ROTATE') return 'JWT_KEY';
    if (action === 'PLATFORM_ROTATE') return 'PLATFORM_PAYLOAD_KEY';
    if (action === 'RESPONSE_ROTATE' || action === 'RESPONSE_UPDATE') return 'MERCHANT_RESPONSE_KEY';
    if (!knownMaterial(type)) return undefined;
    if (action === 'KEY_STATUS' || action === 'KEY_ROTATE') {
        if (type === 'PLATFORM_PUBLIC_KEY') return 'PLATFORM_PAYLOAD_KEY';
        if (type === 'MERCHANT_RESPONSE_PRIVATE_KEY' || type === 'MERCHANT_RESPONSE_PUBLIC_KEY') return 'MERCHANT_RESPONSE_KEY';
    }
    return type;
}

export function describeOperation(action: Action, type: unknown, enabled: unknown, english: boolean) {
    const index = english ? 1 : 0;
    const material = materialForAction(action, type);
    let label: string = actions[action][index];
    if (action === 'KEY_STATUS' && typeof enabled === 'boolean') {
        label = enabled ? ['启用', 'Enable'][index] : ['停用', 'Disable'][index];
    }
    if (['KEY_VIEW', 'KEY_COPY', 'KEY_DOWNLOAD', 'KEY_ROTATE', 'KEY_STATUS'].includes(action)) {
        const name = integrationMaterialName(material, english ? 'en-US' : 'zh-CN');
        label += (english || material === 'JWT_KEY' ? ' ' : '') + name;
    }
    let help: string = material ? materials[material].help[index] : '';
    if (action === 'KEY_INIT') {
        help = ['将为该商户首次生成 JWT 共享签名密钥、平台请求密钥对和商户响应密钥对。',
            'Creates the JWT signing secret, platform request key pair and merchant response key pair for this merchant.'][index];
    } else if (action === 'RESPONSE_UPDATE') {
        help = ['仅提交公钥会清除平台托管的旧私钥。请确认商户已保存配对私钥，用于解密响应和交易结果回调。',
            'Submitting only a public key removes the existing private key from platform storage. Confirm the merchant has the matching private key for responses and callbacks.'][index];
    } else if (material === 'MERCHANT_RESPONSE_KEY' && (action === 'RESPONSE_ROTATE' || action === 'KEY_ROTATE')) {
        label = actions.RESPONSE_ROTATE[index];
        help = ['如已配置，原密钥对将被替换。平台将用新公钥加密响应和交易结果回调，请与商户同步更换解密私钥。',
            'This replaces any existing key pair. The platform will encrypt responses and callbacks with the new public key. Coordinate the private key change with the merchant.'][index];
    } else if (material === 'PLATFORM_PAYLOAD_KEY' && (action === 'PLATFORM_ROTATE' || action === 'KEY_ROTATE')) {
        help = ['轮换后，商户需改用新公钥加密请求。请与商户同步更新配置，避免平台无法解密请求。',
            'The merchant must encrypt new requests with the new public key. Coordinate the switch to avoid decryption failures.'][index];
    } else if (material === 'JWT_KEY' && (action === 'KEY_ROTATE' || action === 'JWT_ROTATE')) {
        help = ['新密钥生效后，旧密钥将停用。请与商户同步更新签发 JWT 的服务端配置。',
            'The previous secret will be disabled. Coordinate the change to the merchant’s JWT signing configuration.'][index];
    } else if (material === 'JWT_KEY' && action === 'KEY_STATUS') {
        help = enabled === false
            ? ['停用后，使用此密钥签发的 JWT 将无法通过验证，可能影响商户的 OpenAPI 请求。',
                'JWTs signed with this secret will no longer pass verification. This may affect the merchant’s API requests.'][index]
            : ['启用前请确认商户服务端使用此密钥签发 OpenAPI 请求的 JWT。',
                'Confirm the merchant server uses this secret to sign OpenAPI request JWTs before enabling it.'][index];
    }
    return { label, help };
}
