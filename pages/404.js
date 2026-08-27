import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function NotFoundPage() {
    const router = useRouter();
    const [show, setShow] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Remove HttpOnly cookie by making a request to the server
                const response = await fetch('/api/logout', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    credentials: 'include', // To send cookies along with the request
                });

                if (response.ok) {
                    localStorage.removeItem('roleName');
                    localStorage.removeItem('roleId');
                    localStorage.removeItem('currentUser');
                    localStorage.removeItem('loginSupplierId');
                    localStorage.removeItem('loginSupplierName');
                    localStorage.removeItem('dmId');
                    localStorage.removeItem('dmName');
                    localStorage.removeItem('srmId');
                    localStorage.removeItem('srmName');
                    localStorage.removeItem('depotId');
                    localStorage.removeItem('depotName');
                    // window.location.href = `${process.env.LOGOUT_URL}`;
                } else {
                    console.error('Failed to logout');
                }
            } catch (error) {
                console.error('Error logging out:', error);
            }
        };
        if (typeof window !== "undefined") {
            fetchData();
        }
        // Trigger animation after mount
        setTimeout(() => setShow(true), 200);
    }, []);

    const handleRedirect = () => {
        setTimeout(() => {
            window.location.href = `${process.env.LOGOUT_URL}`;
        }, 300); // Delay for smooth animation
    };

    return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-100 text-center px-4 select-none">
            {/* Animated 404 */}
            <h1
                className={`text-8xl font-extrabold text-red-500 drop-shadow-lg transform transition-all duration-500 ${show ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
            >
                404
            </h1>

            {/* Animated Subtext */}
            <p
                className={`text-lg text-gray-600 mt-4 transform transition-all duration-700 ${show ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
            >
                Oops! Page not found.
            </p>

            {/* Animated Button */}
            <div
                className={`mt-6 transition-all duration-700 ${show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
            >
                <button
                    className="px-6 py-3 bg-blue-600 text-white text-lg font-medium rounded-md shadow-md hover:bg-blue-700 transform transition-transform duration-300 hover:scale-105 active:scale-95"
                    onClick={handleRedirect}
                >
                    Go to Home
                </button>
            </div>
        </div>
    );
}
