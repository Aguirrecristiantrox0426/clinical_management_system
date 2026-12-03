package co.clinicavida;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;
import static co.clinicavida.Domain.*;
import static co.clinicavida.Inputs.*;
import static co.clinicavida.Views.*;

@Service
@Transactional(readOnly = true)
class BillingService {
    private final Store db;

    BillingService(Store db) { this.db = db; }

    public List<FacturaOut> invoices() {
        return db.list(Factura.class, "from Factura order by fecha desc, idFactura desc")
                .stream().map(this::view).toList();
    }

    public FacturaDetalle invoice(int id) {
        var row = db.get(Factura.class, id);
        return new FacturaDetalle(view(row), details(id).stream().map(Views::out).toList(),
                payments(id).stream().map(Views::out).toList(),
                db.list(Comprobante.class, "from Comprobante where idFactura = ?1 order by idComprobante", id)
                        .stream().map(Views::out).toList());
    }

    @Transactional
    public FacturaDetalle save(Integer id, FacturaIn input) {
        var patient = db.get(Paciente.class, input.idPaciente());
        if (patient.estado != Estado.ACTIVO) throw Failure.conflict("El paciente está inactivo");
        var amount = input.detalles().stream()
                .map(item -> item.valorUnitario().multiply(BigDecimal.valueOf(item.cantidad())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        if (amount.compareTo(new BigDecimal("999999999999.99")) > 0)
            throw Failure.invalid("El subtotal excede el valor admitido");

        var row = id == null ? new Factura() : db.lock(Factura.class, id);
        if (id != null) require(row, EstadoFactura.BORRADOR);
        row.idPaciente = patient.idPaciente;
        row.numero = input.numero().trim();
        row.impuestos = input.impuestos();
        if (id == null) {
            row.estado = EstadoFactura.BORRADOR;
            db.insert(row);
        } else {
            db.execute("delete from Detalle where idFactura = ?1", id);
        }
        for (var item : input.detalles()) {
            var line = new Detalle();
            line.idFactura = row.idFactura;
            line.concepto = item.concepto().trim();
            line.cantidad = item.cantidad();
            line.valorUnitario = item.valorUnitario();
            db.insert(line);
            db.refresh(line);
        }
        db.flush();
        db.refresh(row);
        return invoice(row.idFactura);
    }

    @Transactional
    public FacturaDetalle issue(int id) {
        var row = db.lock(Factura.class, id);
        require(row, EstadoFactura.BORRADOR);
        row.estado = EstadoFactura.EMITIDA;
        db.flush();
        db.refresh(row);
        receipt(row, null);
        return invoice(id);
    }

    @Transactional
    public FacturaDetalle annul(int id) {
        var row = db.lock(Factura.class, id);
        require(row, EstadoFactura.EMITIDA);
        row.estado = EstadoFactura.ANULADA;
        db.flush();
        db.refresh(row);
        return invoice(id);
    }

    @Transactional
    public FacturaDetalle pay(int id, PagoIn input) {
        var row = db.lock(Factura.class, id);
        require(row, EstadoFactura.EMITIDA);
        var payment = new Pago();
        payment.idFactura = id;
        payment.valor = input.valor();
        payment.metodoPago = input.metodoPago().trim();
        db.insert(payment);
        db.refresh(payment);
        receipt(row, payment);
        return invoice(id);
    }

    private void receipt(Factura row, Pago payment) {
        var proof = new Comprobante();
        proof.idFactura = row.idFactura;
        proof.idPago = payment == null ? null : payment.idPago;
        proof.tipo = payment == null ? TipoComprobante.FACTURA : TipoComprobante.PAGO;
        proof.numero = payment == null ? "FAC-" + row.idFactura : "PAG-" + payment.idPago;
        db.insert(proof);
        db.refresh(proof);
    }

    private List<Detalle> details(int id) { return db.list(Detalle.class, "from Detalle where idFactura = ?1 order by idDetalle", id); }
    private List<Pago> payments(int id) { return db.list(Pago.class, "from Pago where idFactura = ?1 order by idPago", id); }

    private FacturaOut view(Factura row) {
        var patient = db.get(Paciente.class, row.idPaciente);
        var paid = payments(row.idFactura).stream().map(p -> p.valor).reduce(BigDecimal.ZERO, BigDecimal::add);
        var subtotal = row.subtotal;
        var total = row.total;
        if (row.estado == EstadoFactura.BORRADOR) {
            subtotal = details(row.idFactura).stream().map(d -> d.subtotal).reduce(BigDecimal.ZERO, BigDecimal::add);
            total = subtotal.add(row.impuestos);
        }
        return new FacturaOut(row.idFactura, row.idPaciente, patient.nombres + " " + patient.apellidos,
                row.numero, row.fecha, subtotal, row.impuestos, total, paid, total.subtract(paid), row.estado, row.fechaAnulacion);
    }

    private static void require(Factura row, EstadoFactura state) {
        if (row.estado != state) throw Failure.conflict("La factura debe estar en estado " + state);
    }
}
