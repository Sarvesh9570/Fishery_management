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
	created_by?: number;
}

interface Fisherman {
	id: number;
	name: string;
	email: string;
	fish: Fish[];
}

interface Order {
	id: number;
	fish_name: string;
	type: string;
	unit_price: number;
	quantity: number;
	total_price: number;
	order_date: string;
}

export default function BuyerDashboard() {
	const [fishermen, setFishermen] = useState<Fisherman[]>([]);
	const [myOrders, setMyOrders] = useState<Order[]>([]);
	const [selectedFishId, setSelectedFishId] = useState<number | null>(null);
	const [orderQuantity, setOrderQuantity] = useState<number | string>('');
	const [error, setError] = useState('');
	const [success, setSuccess] = useState('');
	const router = useRouter();

	useEffect(() => {
		const token = localStorage.getItem('token');
		const role = localStorage.getItem('role');

		if (!token || role !== 'buyer') {
			router.push('/login');
		}
		fetchFishermenAndFish();
		fetchOrders();
	}, []);

	const authHeaders = () => ({ 'x-auth-token': localStorage.getItem('token') || '' });

	const fetchFishermenAndFish = async () => {
		try {
			const res = await fetch('http://localhost:5000/api/fishermen/with-fish', {
				headers: authHeaders(),
			});
			const data = await res.json();
			if (res.ok) {
				setFishermen(data);
			} else {
				setError(data.msg || 'Failed to fetch fishermen');
			}
		} catch (err) {
			console.error(err);
			setError('Network error or server is down.');
		}
	};

	const fetchOrders = async () => {
		try {
			const res = await fetch('http://localhost:5000/api/orders', {
				headers: authHeaders(),
			});
			const data = await res.json();
			if (res.ok) {
				setMyOrders(data);
			} else {
				setError(data.msg || 'Failed to fetch orders');
			}
		} catch (err) {
			console.error(err);
			setError('Network error or server is down.');
		}
	};

	const handleOrder = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');
		setSuccess('');

		if (!selectedFishId || typeof orderQuantity !== 'number' || orderQuantity <= 0) {
			setError('Please select a fish and enter a positive quantity.');
			return;
		}

		try {
			const res = await fetch('http://localhost:5000/api/orders', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					...authHeaders(),
				},
				body: JSON.stringify({ fish_id: selectedFishId, quantity: orderQuantity }),
			});

			const data = await res.json();

			if (res.ok) {
				setSuccess(data.msg || 'Order placed successfully!');
				setSelectedFishId(null);
				setOrderQuantity('');
				fetchFishermenAndFish();
				fetchOrders();
			} else {
				setError(data.msg || 'Failed to place order.');
			}
		} catch (err) {
			console.error(err);
			setError('Network error or server is down.');
		}
	};

	const onOrderQtyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const v = e.target.value;
		setOrderQuantity(v === '' ? '' : parseInt(v, 10));
	};

	const handleLogout = () => {
		localStorage.removeItem('token');
		localStorage.removeItem('role');
		router.push('/login');
	};

	return (
		<div className="min-h-screen bg-gray-100 p-8">
			<div className="flex justify-between items-center mb-6">
				<h1 className="text-3xl font-bold">Buyer Dashboard</h1>
				<button
					onClick={handleLogout}
					className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
				>
					Logout
				</button>
			</div>

			{error && <p className="text-red-500 text-center mb-4">{error}</p>}
			{success && <p className="text-green-500 text-center mb-4">{success}</p>}

			{/* Fishermen and their Fish */}
			<div className="bg-white p-6 rounded shadow-md mb-8">
				<h2 className="text-2xl font-bold mb-4">Fishermen and Available Fish</h2>
				{fishermen.length === 0 ? (
					<p>No fishermen found.</p>
				) : (
					<div className="space-y-6">
						{fishermen.map(fm => (
							<div key={fm.id} className="border rounded p-4">
								<h3 className="text-xl font-semibold mb-2">{fm.name} <span className="text-gray-500 text-sm">({fm.email})</span></h3>
								{fm.fish.length === 0 ? (
									<p className="text-gray-600">No fish listed.</p>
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
													<th className="py-2 px-4 border-b text-left">Order</th>
												</tr>
											</thead>
											<tbody>
												{fm.fish.map(f => (
													<tr key={f.id}>
														<td className="py-2 px-4 border-b">{f.name}</td>
														<td className="py-2 px-4 border-b">{f.type}</td>
														<td className="py-2 px-4 border-b">${Number(f.price).toFixed(2)}</td>
														<td className="py-2 px-4 border-b">{f.quantity}</td>
														<td className="py-2 px-4 border-b">{f.image_url && (<img src={f.image_url} alt={f.name} className="h-12 w-12 object-cover rounded" />)}</td>
														<td className="py-2 px-4 border-b">
															<button
																onClick={() => setSelectedFishId(f.id)}
																className="bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-3 rounded"
																disabled={f.quantity === 0}
															>
																Order
															</button>
														</td>
													</tr>
												))}
											</tbody>
										</table>
									</div>
								)}
							</div>
						))}
					</div>
				)}
			</div>

			{/* Place Order */}
			{selectedFishId && (
				<div className="bg-white p-6 rounded shadow-md mb-8">
					<h2 className="text-2xl font-bold mb-4">Place Order</h2>
					<form onSubmit={handleOrder}>
						<div className="mb-4">
							<label htmlFor="orderQuantity" className="block text-gray-700 text-sm font-bold mb-2">Quantity:</label>
							<input
								type="number"
								id="orderQuantity"
								className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
								value={orderQuantity}
								onChange={onOrderQtyChange}
								required
								min="1"
							/>
						</div>
						<button
							type="submit"
							className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline w-full"
						>
							Confirm Order
						</button>
						<button
							type="button"
							onClick={() => setSelectedFishId(null)}
							className="mt-2 bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline w-full"
						>
							Cancel
						</button>
					</form>
				</div>
			)}

			{/* My Orders */}
			<div className="bg-white p-6 rounded shadow-md">
				<h2 className="text-2xl font-bold mb-4">My Orders</h2>
				{myOrders.length === 0 ? (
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
								{myOrders.map((order) => (
									<tr key={order.id}>
										<td className="py-2 px-4 border-b">{order.id}</td>
										<td className="py-2 px-4 border-b">{order.fish_name}</td>
										<td className="py-2 px-4 border-b">{order.type}</td>
										<td className="py-2 px-4 border-b">${Number(order.unit_price).toFixed(2)}</td>
										<td className="py-2 px-4 border-b">{order.quantity}</td>
										<td className="py-2 px-4 border-b">${Number(order.total_price).toFixed(2)}</td>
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
