"use client";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Field, Input, Select } from "@/components/ui/form";
import { ItemsInv } from "@/lib/types";
import { DataTable } from "@/components/table/data-table";
import { UseInvoicesHook } from "@/lib/hooks/use-invoice";
import { InvoiceForm } from "./invoice-form";

export default function InvoiceTable({ invoices,customers }: { invoices: ItemsInv[];customers: { id: string; fullName: string }[]; }) {
    // Hook
    const { columns, tableLabels, rowActions, t, editingRow, setEditingRow, deletingRow, setDeletingRow, deleting, confirmDelete } = UseInvoicesHook(invoices)
    return (
        <>
            <DataTable
                data={invoices}
                columns={columns}
                labels={tableLabels}
                rowActions={rowActions}
            />

            {/* Edit Modal */}
            <InvoiceForm
                mode="edit"
                customers={customers}
                invoice={editingRow}
                open={!!editingRow}
                onOpenChange={(open) => {
                    if (!open) setEditingRow(null);
                }}
            />

            {/* Delete Confirmation Modal */}
            <Modal
                open={!!deletingRow}
                onClose={() => setDeletingRow(null)}
                title={t("deleteTitle")}
            >
                <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                        {t("deleteConfirm", { title: deletingRow?.number ?? "" })}
                    </p>
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeletingRow(null)}
                            disabled={deleting}
                        >
                            {t("cancel")}
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={confirmDelete}
                            disabled={deleting}
                        >
                            {t("delete")}
                        </Button>
                    </div>
                </div>
            </Modal>
        </>
    );
}


