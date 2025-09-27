declare module '#auth-utils' {
    interface User {
        login: string,
        email: string,
        googleId: string,
        name: string
    }

    interface UserSession {
        // Add your own fields
    }

    interface SecureSessionData {
        // Add your own fields
    }
}

export { }
