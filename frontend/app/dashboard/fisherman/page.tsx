'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Fish {
    id: number;
    name: string;
    type: string;
    price: number;
    quantity: number;
    image_url?: string;
    created_by: number;
}

export default function FishermanDashboard() {
    const [fishList, setFishList] = useState<Fish[]>([]);
    const [name, setName] = useState('');
    const [type, setType] = useState('');
    const [price, setPrice] = useState<number | string>('');
    const [quantity, setQuantity] = useState<number | string>('');
    const [image_url, setImageUrl] = useState('');
    const [editingFish, setEditingFish] = useState<Fish | null>(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');

        if (!token || role !== 'fisherman') {
            router.push('/login');
        }
        fetchFish();
    }, []);

    const fetchFish = async () => {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch('http://localhost:5000/api/fish', {
                headers: {
                    'x-auth-token': token || '',
                },
            });
            const data = await res.json();
            if (res.ok) {
                setFishList(data);
            } else {
                setError(data.msg || 'Failed to fetch fish.');
            }
        } catch (err) {
            console.error(err);
            setError('Network error or server is down.');
        }
    };

    const handleAddFish = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        const token = localStorage.getItem('token');

        if (typeof price !== 'number' || typeof quantity !== 'number' || price <= 0 || quantity <= 0) {
            setError('Price and quantity must be positive numbers.');
            return;
        }

        try {
            const res = await fetch('http://localhost:5000/api/fish', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token || '',
                },
                body: JSON.stringify({ name, type, price, quantity, image_url }),
            });

            const data = await res.json();

            if (res.ok) {
                setSuccess(data.msg);
                setName('');
                setType('');
                setPrice('');
                setQuantity('');
                setImageUrl('');
                fetchFish();
            } else {
                setError(data.msg || 'Failed to add fish.');
            }
        } catch (err) {
            console.error(err);
            setError('Network error or server is down.');
        }
    };

    const handleEditClick = (fish: Fish) => {
        setEditingFish(fish);
        setName(fish.name);
        setType(fish.type);
        setPrice(fish.price);
        setQuantity(fish.quantity);
        setImageUrl(fish.image_url || '');
    };

    const handleUpdateFish = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        const token = localStorage.getItem('token');

        if (!editingFish) return;
        if (typeof price !== 'number' || typeof quantity !== 'number' || price <= 0 || quantity <= 0) {
            setError('Price and quantity must be positive numbers.');
            return;
        }

        try {
            const res = await fetch(`http://localhost:5000/api/fish/${editingFish.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token || '',
                },
                body: JSON.stringify({ name, type, price, quantity, image_url }),
            });

            const data = await res.json();

            if (res.ok) {
                setSuccess(data.msg);
                setEditingFish(null);
                setName('');
                setType('');
                setPrice('');
                setQuantity('');
                setImageUrl('');
                fetchFish();
            } else {
                setError(data.msg || 'Failed to update fish.');
            }
        } catch (err) {
            console.error(err);
            setError('Network error or server is down.');
        }
    };

    const handleDeleteFish = async (id: number) => {
        const token = localStorage.getItem('token');
        if (!confirm('Are you sure you want to delete this fish?')) return;

        try {
            const res = await fetch(`http://localhost:5000/api/fish/${id}`, {
                method: 'DELETE',
                headers: {
                    'x-auth-token': token || '',
                },
            });

            const data = await res.json();

            if (res.ok) {
                setSuccess(data.msg);
                fetchFish();
            } else {
                setError(data.msg || 'Failed to delete fish.');
            }
        } catch (err) {
            console.error(err);
            setError('Network error or server is down.');
        }
    };

    // Handlers to avoid NaN in controlled inputs
    const onPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const v = e.target.value;
        setPrice(v === '' ? '' : parseFloat(v));
    };
    const onQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const v = e.target.value;
        setQuantity(v === '' ? '' : parseInt(v, 10));
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        router.push('/login');
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Fisherman Dashboard</h1>
                <button
                    onClick={handleLogout}
                    className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                >
                    Logout
                </button>
            </div>

            {error && <p className="text-red-500 text-center mb-4">{error}</p>}
            {success && <p className="text-green-500 text-center mb-4">{success}</p>}

            <div className="bg-white p-6 rounded shadow-md mb-8">
                <h2 className="text-2xl font-bold mb-4">{editingFish ? 'Edit Fish' : 'Add New Fish'}</h2>
                <form onSubmit={editingFish ? handleUpdateFish : handleAddFish}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label htmlFor="name" className="block text-gray-700 text-sm font-bold mb-2">Name:</label>
                            <input
                                type="text"
                                id="name"
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="type" className="block text-gray-700 text-sm font-bold mb-2">Type:</label>
                            <input
                                type="text"
                                id="type"
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="price" className="block text-gray-700 text-sm font-bold mb-2">Price:</label>
                            <input
                                type="number"
                                id="price"
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                value={price}
                                onChange={onPriceChange}
                                required
                                min="0.01"
                                step="0.01"
                            />
                        </div>
                        <div>
                            <label htmlFor="quantity" className="block text-gray-700 text-sm font-bold mb-2">Quantity:</label>
                            <input
                                type="number"
                                id="quantity"
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                value={quantity}
                                onChange={onQuantityChange}
                                required
                                min="1"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label htmlFor="image_url" className="block text-gray-700 text-sm font-bold mb-2">Image URL (Optional):</label>
                            <input
                                type="text"
                                id="image_url"
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                value={image_url}
                                onChange={(e) => setImageUrl(e.target.value)}
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline w-full"
                    >
                        {editingFish ? 'Update Fish' : 'Add Fish'}
                    </button>
                    {editingFish && (
                        <button
                            type="button"
                            onClick={() => {
                                setEditingFish(null);
                                setName('');
                                setType('');
                                setPrice('');
                                setQuantity('');
                                setImageUrl('');
                            }}
                            className="ml-2 bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline w-full md:w-auto"
                        >
                            Cancel Edit
                        </button>
                    )}
                </form>
            </div>

            <div className="bg-white p-6 rounded shadow-md">
                <h2 className="text-2xl font-bold mb-4">Your Fish Listings</h2>
                {fishList.length === 0 ? (
                    <p>No fish listed yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full bg-white">
                            <thead>
                                <tr>
                                    <th className="py-2 px-4 border-b text-left">Name</th>
                                    <th className="py-2 px-4 border-b text-left">Type</th>
                                    <th className="py-2 px-4 border-b text-left">Price</th>
                                    <th className="py-2 px-4 border-b text-left">Quantity</th>
                                    <th className="py-2 px-4 border-b text-left">Image</th>
                                    <th className="py-2 px-4 border-b text-left">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {fishList.map((fish) => (
                                    <tr key={fish.id}>
                                        <td className="py-2 px-4 border-b">{fish.name}</td>
                                        <td className="py-2 px-4 border-b">{fish.type}</td>
                                        <td className="py-2 px-4 border-b">${fish.price}</td>
                                        <td className="py-2 px-4 border-b">{fish.quantity}</td>
                                        <td className="py-2 px-4 border-b">
                                            {fish.image_url && <img src={fish.image_url} alt={fish.name} className="h-12 w-12 object-cover rounded" />}
                                        </td>
                                        <td className="py-2 px-4 border-b">
                                            <button
                                                onClick={() => handleEditClick(fish)}
                                                className="bg-yellow-500 hover:bg-yellow-700 text-white font-bold py-1 px-3 rounded mr-2"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDeleteFish(fish.id)}
                                                className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-3 rounded"
                                            >
                                                Delete
                                            </button>
                                        </td>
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
