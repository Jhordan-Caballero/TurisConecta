"""Errores de negocio. Cada uno corresponde a un caso límite de la rúbrica."""


class ErrorNegocio(Exception):
    """Base de los errores que se muestran al usuario."""


class PresupuestoInsuficiente(ErrorNegocio):
    pass


class SinCapacidad(ErrorNegocio):
    pass


class FechasCruzadas(ErrorNegocio):
    pass


class DatosIncompletos(ErrorNegocio):
    pass


class NoPermitido(ErrorNegocio):
    pass
