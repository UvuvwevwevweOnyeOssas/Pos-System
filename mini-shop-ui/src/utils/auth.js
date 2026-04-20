export const getRolesFromToken = () => {
    const token = localStorage.getItem('token');
    if (!token) return [];
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        // In your log, the key was "authorities"
        return payload.authorities || [];
    } catch (e) {
        return [];
    }
};