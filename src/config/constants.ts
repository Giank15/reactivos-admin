export const APP_CONSTANTS = {
    // Auth & Session
    AUTH: {
        // Trigger the session expiring prompt at 4h 59m (1 min before 5h backend token expiry)
        SESSION_PROMPT_TIMEOUT_MS: ((5 * 60) - 1) * 60 * 1000,
        // How many seconds the user has to react to the modal
        SESSION_MODAL_COUNTDOWN_SEC: 60,
    },

    // UI Defaults
    UI: {
        DEFAULT_PAGINATION_LIMIT: 10,
    },

    // HTTP / API
    API: {
        DEFAULT_TIMEOUT_MS: 30000,
    }
};
