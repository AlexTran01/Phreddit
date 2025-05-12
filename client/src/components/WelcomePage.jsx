import "../stylesheets/WelcomePage.css";
import axios from "axios";
import { useEffect, useState } from "react";
import { ToastContainer, toast } from 'react-toastify';
import { useLocation } from "react-router-dom";
import { useNavigate } from 'react-router-dom';

export default function WelcomePage(){

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(function () {
        const message = location.state?.toastMessage;
        if (message) {
          toast.success(message);
        }
    }, [location]);

    async function handleLogin() {
        //send to backend
        const tempUsername = username;
        const tempPassword = password;
        setPassword("");
        setUsername("");

        //send to backend:
        try{
            const res = await axios.post("http://localhost:8000/login", {
                username: username, 
                password: password},
                {
                    withCredentials: true
                });
           
            navigate("/appPage");


        }catch(e){
            const errorMessage = e.response?.data?.error || "unkown error"
            toast.error(errorMessage);
        }
    };


    return (
        <div className="welcome-content-container">
            <h1> Welcome to Phreddit</h1>
            <ToastContainer pauseOnHover={false} autoClose={2000} position="top-right"/>
            <div className="user-input">
                {/* <label for="username"> Username:  </label> */}
                <input type="text" name="username" placeholder="Username" value={username} onChange={(prev)=>setUsername(prev.target.value)}/>
            </div>
               
            <div className="user-input">
                {/* <label for="password"> Password:  </label> */}
                <input type="text" name="password" placeholder="Password" value={password} onChange={(prev)=>setPassword(prev.target.value)}/>
            </div>

            <button id="button-login" onClick={handleLogin}> Login </button>

            <div className="link-container">
                <p>Don't have an account?</p>
                <div className="button-container">
                    <button className="sub-button" onClick={()=>navigate("/signup")}> Sign Up </button>
                    <button className="sub-button" onClick={()=>navigate("/apppage", { state: { isUser: false } })}> Use as Guest </button>
                </div>
            </div>
           
        </div>
      
    );
}