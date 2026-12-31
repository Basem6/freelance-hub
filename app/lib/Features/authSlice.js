import { createSlice } from '@reduxjs/toolkit'

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        user: null,
        isAuthenticated: false,
        loading: false,
        error: null
    },
    reducers: {
        setUser: (state, action) => {
            const user = action.payload
            state.user = user
            state.isAuthenticated = true
            state.error = null
            
            if (typeof window !== 'undefined') {
                localStorage.setItem('user', JSON.stringify(state.user))
            }
        },
        updateUser(state, action) {
        if (!state.user) return;
        
        state.user = {
        ...state.user,
        ...action.payload, 
        };
        if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(state.user));
        }
    },
            
        
        logout: (state) => {
            state.user = null
            state.isAuthenticated = false
            state.error= null
            
            if (typeof window !== 'undefined') {
                localStorage.removeItem('user')
            }
        },
        setError: (state, action) => {
            state.error = action.payload
            state.loading = false
        },
        setLoading: (state, action) => {
            state.loading = action.payload
        }
    }
})

export const { setUser, logout, setError, setLoading , updateUser } = authSlice.actions
export default authSlice.reducer