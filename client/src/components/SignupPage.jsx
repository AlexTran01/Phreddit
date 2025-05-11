import "../stylesheets/WelcomePage.css";
import axios from "axios";
import { useState } from "react";
import { ToastContainer, toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

export default function SignUpPage(){

    const [firstName, setFirstName] = useState("");
    const [lastName, setUserLastName] = useState("");
    const [password, setPassword] = useState("");
    const [email, setEmail] = useState("");
    const [confirmation, setConfirmation] = useState("");

    const navigate = useNavigate();

    function isEmailCorrectFormat(email){
        const isValid = email.match( /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/)
        if(!isValid){
            toast.error("Incorrect email format.")
            return false;
        }
        return true;
    }

    function confirmPassword(){
        if(password !== confirmation){
            toast.error("Your passwords don't match...")
            return false;
        }
        return true;
    }


    async function handleSignUp(){
        const isCorrect = confirmPassword() & isEmailCorrectFormat(email);
        if(!isCorrect){
            return ;
        }

        try{
            const res = await axios.post('http://localhost:8000/signup', {
                firstName: firstName,
                lastName: lastName,
                username: email,
                password: password
            });
            console.log("res",res);
            navigate("/",{state: { toastMessage: "User Created"}});

        }catch(err){
            console.log(err);
            const errorMessage = err.response?.data?.error || "unkown error occurred";
            toast.error(errorMessage);  
        }

    }
    return(
        <>
            <div className="welcome-content-container" id="sign-up-container">
            <h1> Sign Up</h1>
            <ToastContainer pauseOnHover={false} autoClose={4000} position="top-right"/>
            <div className="user-input username-input">
                <input type="text" name="firstName" placeholder="First Name" value={firstName} onChange={(prev)=>setFirstName(prev.target.value)}/>
                <input id="lastname-input-field" type="text" name="lastName" placeholder="Last Name" value={lastName} onChange={(prev)=>setUserLastName(prev.target.value)}/>
            </div>
               
            <div className="user-input">
                <input type="text" name="email" placeholder="Email" value={email} onChange={(prev)=>setEmail(prev.target.value)}/>
            </div>   

            <div className="user-input">
                <input type="text" name="password" placeholder="Password" value={password} onChange={(prev)=>setPassword(prev.target.value)}/>
            </div>

            <div className="user-input">
                <input type="text" name="passwordConfirmation" placeholder="Retype Your Password" value={confirmation} 
                    onChange={(prev)=>setConfirmation(prev.target.value)}
                    />
            </div>

            <button id="button-login" onClick={handleSignUp}> Create Account </button>

            <div className="link-container">
                <p>Already have an account?</p>
                <div className="button-container">
                    <button className="sub-button" onClick={()=>navigate("/")}> Log Up </button>
                    <button className="sub-button" onClick={()=>navigate("/apppage")}> Use as Guest </button>
                </div>
            </div>
           
        </div>

        </>
    );
}