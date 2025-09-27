export default defineOAuthGoogleEventHandler({
    config: {
    },
    async onSuccess(event, { user, tokens }) {
        console.log(user);
        await setUserSession(event, {
            user: {
                googleId: user.sub,
                email: user.email,
                name: user.name
            }
        })
        return sendRedirect(event, '/')
    },
    onError(event, error) {
        console.error('GOOGLE OAuth error:', error)
        return sendRedirect(event, '/')
    },
})
