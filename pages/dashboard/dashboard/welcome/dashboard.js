import React, { useEffect, useState } from "react";
import Seo from "@/shared/layout-components/seo/seo";

const WelcomeDashboard = () => {
    const [userName, setUserName] = useState("");

    useEffect(() => {
        let intervalId;

        const fetchData = async () => {
            const currentUser = localStorage.getItem("currentUser");
            setUserName(currentUser || "Guest");

            // Validate supplierId
            if (currentUser) {
                if (intervalId) clearInterval(intervalId);
            }
        };

        // Fetch data immediately and start checking at intervals
        fetchData();
        intervalId = setInterval(fetchData, 1000); // Check every 1 second

        // Cleanup interval when the component unmounts
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, []);

    // useEffect(() => {
    //     // Fetch the user's name from localStorage
    //     const currentUser = localStorage.getItem("currentUser");
    //     setUserName(currentUser || "Guest");
    // }, []);

    return (
        <div className="relative h-screen overflow-hidden bg-gray-900">
            {/* SEO Metadata */}
            <Seo title="Welcome to The TASMAC Dashboard" />

            {/* Circular Radial Gradient Background */}
            <div
                className="absolute inset-0 bg-blue-700"
                style={{
                    // background: "radial-gradient(circle, rgba(75, 85, 99, 0.8), rgba(17, 24, 39, 1))",
                    background: "radial-gradient(circle, rgba(91, 66, 243, 0.6), rgba(17, 24, 39, 0.6))",
                }}
            ></div>

            {/* Abstract Curved Lines and Rings */}
            <div className="absolute inset-0 pointer-events-none">
                {/* Top Left Circle */}
                <div className="absolute top-1/4 left-1/3 w-72 h-72 border-t-8 border-blue-400 rounded-full opacity-20 animate-spin-slow"></div>
                {/* Bottom Right Circle */}
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 border-b-8 border-blue-200 rounded-full opacity-10 animate-pulse animate-spin-slow"></div>
                {/* Flowing Wave Effect */}
                <div className="absolute -top-1/4 -left-1/4 w-[150%] h-[150%] opacity-10 bg-gradient-to-r from-blue-400 to-transparent rounded-full blur-3xl"></div>
            </div>

            {/* Glowing Bokeh Effects */}
            <div>
                {/* Bright Smaller Dots */}
                <div className="absolute top-10 left-10 w-4 h-4 bg-blue-400 rounded-full blur-lg opacity-80 animate-pulse"></div>
                <div className="absolute bottom-20 right-20 w-6 h-6 bg-purple-300 rounded-full blur-xl opacity-60 animate-pulse"></div>
                <div className="absolute top-1/3 left-1/4 w-5 h-5 bg-blue-200 rounded-full blur-lg opacity-90 animate-ping"></div>
                <div className="absolute bottom-1/4 right-1/5 w-4 h-4 bg-yellow-300 rounded-full blur-lg opacity-70 animate-ping"></div>

                {/* Large Glowing Bokeh */}
                <div className="absolute top-1/2 left-1/3 w-24 h-24 bg-blue-400 rounded-full blur-3xl opacity-40 animate-pulse"></div>
                <div className="absolute bottom-1/3 right-1/4 w-32 h-32 bg-pink-400 rounded-full blur-3xl opacity-30 animate-pulse"></div>
                <div className="absolute bottom-10 left-1/5 w-28 h-28 bg-yellow-400 rounded-full blur-3xl opacity-40 animate-ping"></div>
            </div>

            {/* Centered Content */}
            <div className="relative flex flex-col items-center justify-center h-full text-center z-10">
                <h1 className="text-4xl md:text-6xl font-extrabold text-gray-200 uppercase tracking-widest drop-shadow-lg">
                    Welcome to
                </h1>
                <div className="mt-4 text-5xl md:text-7xl font-bold text-blue-400 drop-shadow-2xl tracking-wider">
                    The TASMAC Dashboard
                </div>
                <p className="mt-6 text-lg text-gray-300 font-light">
                    Hello, <span className="font-semibold text-blue-300">{userName}</span>. 
                    Your insights await you.
                </p>
            </div>
        </div>
    );
};

WelcomeDashboard.layout = "Contentlayout";
export default WelcomeDashboard;
