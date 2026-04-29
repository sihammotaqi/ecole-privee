import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useInvoice, useDownloadInvoicePdf } from '../../hooks/useFinance';
import { ArrowLeftIcon, PrinterIcon, ArrowDownTrayIcon, CheckCircleIcon, ClockIcon } from '@heroicons/react/24/outline';
import { Card, Button, Badge } from '../../components/ui';

export default function InvoiceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError } = useInvoice(id);
  const downloadPdf = useDownloadInvoicePdf();

  const invoice = data?.data;

  const handleDownload = () => {
    if (!invoice) return;
    downloadPdf.mutate({ id: invoice.id, invoiceNumber: invoice.invoice_number });
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex justify-center items-center">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (isError || !invoice) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <p className="text-gray-600 dark:text-gray-400 font-bold">Facture introuvable.</p>
        <button onClick={() => navigate('/invoices')} className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm font-medium">
          Retour à la liste
        </button>
      </div>
    );
  }

  const isPaid = invoice.status === 'paid';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Actions Bar (Not printed) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" /> Retour
        </button>
        <div className="flex items-center gap-3">
          <Button
            onClick={handlePrint}
            variant="secondary"
            icon={PrinterIcon}
          >
            Imprimer
          </Button>
          <Button
            onClick={handleDownload}
            disabled={downloadPdf.isPending}
            icon={ArrowDownTrayIcon}
          >
            {downloadPdf.isPending ? 'Téléchargement...' : 'Télécharger PDF'}
          </Button>
        </div>
      </div>

      {/* Printable Invoice Container */}
      <Card className="p-8 md:p-12 print:shadow-none print:border-none print:p-0 print:bg-transparent">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start mb-12">
          <div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight mb-1">FACTURE</h1>
            <p className="text-gray-500 dark:text-gray-400 font-bold font-mono">#{invoice.invoice_number}</p>
            
            <div className="mt-4">
              <Badge variant={isPaid ? 'success' : 'warning'} className="inline-flex items-center gap-1.5 px-3 py-1">
                {isPaid ? <CheckCircleIcon className="w-4 h-4" /> : <ClockIcon className="w-4 h-4" />}
                {isPaid ? 'Payée' : 'En attente'}
              </Badge>
            </div>
          </div>
          
          <div className="mt-6 md:mt-0 text-left md:text-right">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">École Privée d'Excellence</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">123 Avenue Mohammed V</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Casablanca, Maroc</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">contact@ecole-privee.com</p>
          </div>
        </div>

        <div className="h-px bg-gray-200 dark:bg-gray-800 mb-8" />

        {/* Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <div>
            <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">Facturé à</p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">{invoice.student?.user?.full_name ?? 'Élève inconnu'}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-mono">N° Étudiant: {invoice.student?.student_number}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{invoice.student?.address}</p>
          </div>
          <div className="md:text-right">
            <div className="mb-4">
              <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">Date d'émission</p>
              <p className="text-sm font-bold text-gray-900 dark:text-white">
                {new Date(invoice.created_at).toLocaleDateString('fr-FR')}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">Date d'échéance</p>
              <p className="text-sm font-bold text-gray-900 dark:text-white">
                {new Date(invoice.due_date).toLocaleDateString('fr-FR')}
              </p>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="overflow-x-auto mb-8">
          <table className="w-full text-left min-w-[500px]">
            <thead>
              <tr className="border-b-2 border-gray-200 dark:border-gray-700">
                <th className="py-3 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Description</th>
                <th className="py-3 text-right text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider w-24">Qté</th>
                <th className="py-3 text-right text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider w-32">Prix Unitaire</th>
                <th className="py-3 text-right text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider w-32">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items && invoice.items.length > 0 ? (
                invoice.items.map((item) => (
                  <tr key={item.id} className="border-b border-gray-100 dark:border-gray-800 last:border-none">
                    <td className="py-4 text-sm font-bold text-gray-900 dark:text-white">{item.description}</td>
                    <td className="py-4 text-sm font-medium text-right text-gray-600 dark:text-gray-400">{item.quantity}</td>
                    <td className="py-4 text-sm font-mono font-medium text-right text-gray-600 dark:text-gray-400">
                      {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'MAD' }).format(item.unit_price)}
                    </td>
                    <td className="py-4 text-sm font-bold font-mono text-right text-gray-900 dark:text-white">
                      {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'MAD' }).format(item.total_price)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-sm font-medium text-gray-500 dark:text-gray-400">Aucun élément dans cette facture</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-full md:w-1/2 lg:w-1/3 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="font-bold text-gray-600 dark:text-gray-400">Sous-total</span>
              <span className="font-bold font-mono text-gray-900 dark:text-white">
                {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'MAD' }).format(invoice.total_amount)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="font-bold text-gray-600 dark:text-gray-400">Montant payé</span>
              <span className="font-bold font-mono text-emerald-600 dark:text-emerald-400">
                -{new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'MAD' }).format(invoice.paid_amount)}
              </span>
            </div>
            <div className="h-px bg-gray-200 dark:bg-gray-800 my-4" />
            <div className="flex justify-between text-lg">
              <span className="font-black text-gray-900 dark:text-white">Reste à payer</span>
              <span className="font-black font-mono text-indigo-600 dark:text-indigo-400">
                {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'MAD' }).format(invoice.total_amount - invoice.paid_amount)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-16 text-center text-sm font-medium text-gray-400 dark:text-gray-500 print:mt-12">
          <p>Merci pour votre confiance.</p>
          <p>Pour toute question concernant cette facture, veuillez contacter l'administration.</p>
        </div>
      </Card>
    </div>
  );
}
