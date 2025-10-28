'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Order {
    id: number;
    fish_name: string;
    type: string;
    unit_price: number;
    quantity: number;
    total_price: number;
    order_date: string;
}

export default function BuyerOrders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [error, setError] = useState('');
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');

        if (!token || role !== 'buyer') {
            router.push('/login');
        }
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch('http://localhost:5000/api/orders', {
                headers: {
                    'x-auth-token': token || '',
                },
            });
            const data = await res.json();
            if (res.ok) {
                setOrders(data);
            } else {
                setError(data.msg || 'Failed to fetch orders.');
            }
        } catch (err) {
            console.error(err);
            setError('Network error or server is down.');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        router.push('/login');
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">My Orders</h1>
                <button
                    onClick={handleLogout}
                    className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                >
                    Logout
                </button>
            </div>

            {error && <p className="text-red-500 text-center mb-4">{error}</p>}

            <div className="bg-white p-6 rounded shadow-md">
                <h2 className="text-2xl font-bold mb-4">My Orders</h2>
                {orders.length === 0 ? (
                    <p>You have not placed any orders yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full bg-white">
                            <thead>
                                <tr>
                                    <th className="py-2 px-4 border-b text-left">Order ID</th>
                                    <th className="py-2 px-4 border-b text-left">Fish Name</th>
                                    <th className="py-2 px-4 border-b text-left">Type</th>
                                    <th className="py-2 px-4 border-b text-left">Unit Price</th>
                                    <th className="py-2 px-4 border-b text-left">Quantity</th>
                                    <th className="py-2 px-4 border-b text-left">Total Price</th>
                                    <th className="py-2 px-4 border-b text-left">Order Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((order) => (
                                    <tr key={order.id}>
                                        <td className="py-2 px-4 border-b">{order.id}</td>
                                        <td className="py-2 px-4 border-b">{order.fish_name}</td>
                                        <td className="py-2 px-4 border-b">{order.type}</td>
                                        <td className="py-2 px-4 border-b">${order.unit_price.toFixed(2)}</td>
                                        <td className="py-2 px-4 border-b">{order.quantity}</td>
                                        <td className="py-2 px-4 border-b">${order.total_price.toFixed(2)}</td>
                                        <td className="py-2 px-4 border-b">{new Date(order.order_date).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
