import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../services/supabase';
import Modal from '../../components/modal';

export default function UserManagement() {
  const queryClient = useQueryClient();
  
  // Consolidate search states
  const [searchInput, setSearchInput] = useState(''); // 1. User types here
  const [debouncedSearch, setDebouncedSearch] = useState(''); // 2. Updates after 300ms
  const [filterRole, setFilterRole] = useState('all');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<{id: string, name: string} | null>(null);

  // Debounce Effect
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 300);

    return () => clearTimeout(handler);
  }, [searchInput]); // Only watch searchInput

  // Query - Now correctly watches debouncedSearch
  const { data: users, isLoading } = useQuery({
    queryKey: ['admin-users', debouncedSearch, filterRole],
    queryFn: async () => {
      let query = supabase.from('profiles').select('*');
      
      if (filterRole !== 'all') query = query.eq('role', filterRole);
      
      // Use the DEBOUNCED value for the database query
      if (debouncedSearch) query = query.ilike('full_name', `%${debouncedSearch}%`);
      
      const { data, error } = await query.order('full_name', { ascending: true });
      if (error) throw error;
      return data;
    },
    placeholderData: (previousData) => previousData,
  });

  const deleteUser = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('profiles').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setIsModalOpen(false);
    }
  });

  // Remove the simple "if (isLoading) return..." so the UI doesn't disappear
  // during searches. Instead, use it inside the table.

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
        <div className="relative w-full md:w-72">
          <input 
            type="text" 
            value={searchInput} // Bind to searchInput
            placeholder="Search by name..." 
            className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            onChange={(e) => setSearchInput(e.target.value)} // Update searchInput
          />
          {searchInput !== debouncedSearch && (
            <span className="absolute right-3 top-2.5 animate-pulse text-[10px] text-gray-400">...</span>
          )}
        </div>
        
        <div className="flex gap-2">
          {['all', 'artisan', 'client', 'admin'].map((r) => (
            <button
              key={r}
              onClick={() => setFilterRole(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                filterRole === r ? 'bg-indigo-600 text-white shadow-sm' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-opacity duration-200 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">User</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Role</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users?.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-6 py-10 text-center text-gray-400">No users found</td>
              </tr>
            ) : (
              users?.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-6 py-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center border border-indigo-100 overflow-hidden">
                      {u.avatar_url ? (
                        <img src={u.avatar_url} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-indigo-600 font-bold">{u.full_name?.charAt(0)}</span>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{u.full_name}</p>
                      <p className="text-[10px] text-gray-400 truncate w-32">{u.id}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                      u.role === 'artisan' ? 'bg-purple-50 text-purple-600' : 
                      u.role === 'admin' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-3">
                    <button className="text-xs font-bold text-indigo-600 hover:text-indigo-800">Edit</button>
                    <button 
                      onClick={() => {
                        setSelectedUser({id: u.id, name: u.full_name});
                        setIsModalOpen(true);
                      }}
                      className="text-xs font-bold text-red-400 hover:text-red-600"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={() => selectedUser && deleteUser.mutate(selectedUser.id)}
        title="Remove User"
        confirmText={deleteUser.isPending ? "Removing..." : "Remove User"}
        isDanger={true}
      >
        Are you sure you want to remove <span className="font-bold text-gray-900">{selectedUser?.name}</span>?
      </Modal>
    </div>
  );
}

