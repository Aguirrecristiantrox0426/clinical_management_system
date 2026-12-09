package co.clinicavida;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
class Store {
    @PersistenceContext
    private EntityManager em;

    <T> T get(Class<T> type, Object id) {
        return Optional.ofNullable(em.find(type, id)).orElseThrow(() -> Failure.missing("Registro inexistente"));
    }

    <T> T lock(Class<T> type, Object id) {
        return Optional.ofNullable(em.find(type, id, LockModeType.PESSIMISTIC_WRITE))
                .orElseThrow(() -> Failure.missing("Registro inexistente"));
    }

    <T> List<T> list(Class<T> type, String jpql, Object... params) {
        return query(type, jpql, params).getResultList();
    }

    <T> Optional<T> one(Class<T> type, String jpql, Object... params) {
        return query(type, jpql, params).setMaxResults(1).getResultStream().findFirst();
    }

    long count(String jpql, Object... params) {
        return query(Long.class, jpql, params).getSingleResult();
    }

    void insert(Object row) { em.persist(row); }
    void flush() { em.flush(); }
    void refresh(Object row) { em.refresh(row); }
    void remove(Object row) { em.remove(row); }

    int execute(String jpql, Object... params) {
        var query = em.createQuery(jpql);
        for (int i = 0; i < params.length; i++) query.setParameter(i + 1, params[i]);
        return query.executeUpdate();
    }

    private <T> jakarta.persistence.TypedQuery<T> query(Class<T> type, String jpql, Object... params) {
        var query = em.createQuery(jpql, type);
        for (int i = 0; i < params.length; i++) query.setParameter(i + 1, params[i]);
        return query;
    }
}
