
import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { RentAgreement } from '@shared/schema';

export default function ListAgreements() {
  const [agreements, setAgreements] = useState<RentAgreement[]>([]);
  const [filteredAgreements, setFilteredAgreements] = useState<RentAgreement[]>([]);
  const [search, setSearch] = useState({ tenantName: '', tenantContact: '' });

  useEffect(() => {
    fetch('/api/agreements')
      .then(res => res.json())
      .then(data => {
        setAgreements(data);
        setFilteredAgreements(data);
      });
  }, []);

  useEffect(() => {
    const filtered = agreements.filter(agreement => {
      const tenantName = agreement.extractedData?.tenantName?.toLowerCase() || '';
      const tenantContact = agreement.extractedData?.tenantContact || '';
      
      return (
        tenantName.includes(search.tenantName.toLowerCase()) &&
        tenantContact.includes(search.tenantContact)
      );
    });
    setFilteredAgreements(filtered);
  }, [search, agreements]);

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Rent Agreements</h1>
      
      <div className="flex gap-4 mb-6">
        <Input
          placeholder="Search by tenant name"
          value={search.tenantName}
          onChange={(e) => setSearch(prev => ({ ...prev, tenantName: e.target.value }))}
          className="max-w-xs"
        />
        <Input
          placeholder="Search by tenant contact"
          value={search.tenantContact}
          onChange={(e) => setSearch(prev => ({ ...prev, tenantContact: e.target.value }))}
          className="max-w-xs"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="text-left p-4">Property Address</th>
              <th className="text-left p-4">Tenant Name</th>
              <th className="text-left p-4">Contact Number</th>
              <th className="text-left p-4">Monthly Rent</th>
              <th className="text-left p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAgreements.map(agreement => (
              <tr key={agreement.id} className="border-b">
                <td className="p-4">{agreement.extractedData?.propertyAddress || '-'}</td>
                <td className="p-4">{agreement.extractedData?.tenantName || '-'}</td>
                <td className="p-4">{agreement.extractedData?.tenantContact || '-'}</td>
                <td className="p-4">{agreement.extractedData?.monthlyRent || '-'}</td>
                <td className="p-4">
                  <Link to={`/ocr/${agreement.id}`}>
                    <Button variant="link">View Agreement</Button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
