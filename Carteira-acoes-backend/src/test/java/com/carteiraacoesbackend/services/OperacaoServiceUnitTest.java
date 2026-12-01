package com.carteiraacoesbackend.services;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

import com.carteiraacoesbackend.domains.Carteira;
import com.carteiraacoesbackend.domains.Acao;
import com.carteiraacoesbackend.domains.CarteiraAcao;
import com.carteiraacoesbackend.domains.enums.Mercado;
import com.carteiraacoesbackend.domains.enums.Moeda;
import com.carteiraacoesbackend.domains.Operacao;
import com.carteiraacoesbackend.dto.CompraRequest;
import com.carteiraacoesbackend.dto.VendaRequest;
import com.carteiraacoesbackend.exceptions.ApiException;
import com.carteiraacoesbackend.integrations.CotacaoAdapter;
import com.carteiraacoesbackend.integrations.Cotacao;
import com.carteiraacoesbackend.mappers.OperacaoMapper;
import com.carteiraacoesbackend.repositories.CarteiraAcaoRepository;
import com.carteiraacoesbackend.repositories.OperacaoRepository;
import java.util.List;
import java.util.Optional;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

class OperacaoServiceUnitTest {

  @Test
  void buscaOperacaoExistenteERejeitaIdInexistente() {
    OperacaoRepository operacoes = mock(OperacaoRepository.class);
    Operacao operacao = new Operacao();
    operacao.setCarteira(new Carteira());
    when(operacoes.findById(1L)).thenReturn(Optional.of(operacao));
    OperacaoMapper mapper = mock(OperacaoMapper.class);
    OperacaoService service =
        new OperacaoService(
            operacoes,
            mock(CarteiraAcaoRepository.class),
            mock(CarteiraService.class),
            mock(AcaoService.class),
            mock(CotacaoAdapter.class),
            mapper);

    service.buscarPorId(1L);
    verify(mapper).toResponse(operacao);

    when(operacoes.findById(99L)).thenReturn(Optional.empty());
    assertThatThrownBy(() -> service.buscarPorId(99L))
        .isInstanceOf(ApiException.class)
        .extracting(exception -> ((ApiException) exception).getCode())
        .isEqualTo("OPERACAO_NAO_ENCONTRADA");
  }

  @Test
  void listaHistoricoDaCarteiraComOrdenacaoTraduzida() {
    OperacaoRepository operacoes = mock(OperacaoRepository.class);
    when(operacoes.findByCarteiraId(anyLong(), any()))
        .thenReturn(new PageImpl<>(List.of(new Operacao())));
    CarteiraService carteiras = mock(CarteiraService.class);
    when(carteiras.obterEntidade(7L)).thenReturn(new Carteira());
    OperacaoMapper mapper = mock(OperacaoMapper.class);
    OperacaoService service =
        new OperacaoService(
            operacoes,
            mock(CarteiraAcaoRepository.class),
            carteiras,
            mock(AcaoService.class),
            mock(CotacaoAdapter.class),
            mapper);

    service.historico(7L, PageRequest.of(0, 20));
    verify(operacoes).findByCarteiraId(eq(7L), any());
    verify(mapper).toResponse(any(Operacao.class));
  }

  @Test
  void compraEmPosicaoExistenteERejeitaVendaSemPosicao() {
    OperacaoRepository operacoes = mock(OperacaoRepository.class);
    CarteiraAcaoRepository posicoes = mock(CarteiraAcaoRepository.class);
    CarteiraAcao posicao = new CarteiraAcao();
    posicao.setQuantidade(java.math.BigDecimal.ONE);
    when(posicoes.findByCarteiraIdAndAcaoId(1L, 2L))
        .thenReturn(Optional.of(posicao), Optional.empty());
    when(operacoes.save(any(Operacao.class))).thenAnswer(invocation -> invocation.getArgument(0));
    CarteiraService carteiras = mock(CarteiraService.class);
    Carteira carteira = new Carteira();
    carteira.setId(1L);
    when(carteiras.obterEntidade(1L)).thenReturn(carteira);
    AcaoService acoes = mock(AcaoService.class);
    when(acoes.obterEntidade(2L)).thenReturn(acao());
    OperacaoService service =
        new OperacaoService(
            operacoes,
            posicoes,
            carteiras,
            acoes,
            mock(CotacaoAdapter.class),
            mock(OperacaoMapper.class));

    service.comprar(new CompraRequest(1L, 2L, java.math.BigDecimal.ONE, java.math.BigDecimal.TEN, null, null, null));
    verify(posicoes).save(posicao);
    assertThatThrownBy(
            () ->
                service.vender(
                    new VendaRequest(1L, 2L, java.math.BigDecimal.ONE, null, null, null)))
        .isInstanceOf(ApiException.class)
        .extracting(exception -> ((ApiException) exception).getCode())
        .isEqualTo("QUANTIDADE_INSUFICIENTE");
  }

  @Test
  void usaCotacaoAtualNaCompraSemPrecoEConcluiVendaValida() {
    OperacaoRepository operacoes = mock(OperacaoRepository.class);
    CarteiraAcaoRepository posicoes = mock(CarteiraAcaoRepository.class);
    CarteiraAcao posicao = new CarteiraAcao();
    posicao.setQuantidade(new BigDecimal("2"));
    when(posicoes.findByCarteiraIdAndAcaoId(1L, 2L)).thenReturn(Optional.of(posicao));
    when(operacoes.save(any(Operacao.class))).thenAnswer(invocation -> invocation.getArgument(0));
    Carteira carteira = new Carteira();
    carteira.setId(1L);
    CarteiraService carteiras = mock(CarteiraService.class);
    when(carteiras.obterEntidade(1L)).thenReturn(carteira);
    AcaoService acoes = mock(AcaoService.class);
    when(acoes.obterEntidade(2L)).thenReturn(acao());
    CotacaoAdapter cotacao = mock(CotacaoAdapter.class);
    when(cotacao.consultar("TEST3", Mercado.BRASIL))
        .thenReturn(new Cotacao(new BigDecimal("11"), OffsetDateTime.now(ZoneOffset.UTC)));
    OperacaoService service =
        new OperacaoService(
            operacoes, posicoes, carteiras, acoes, cotacao, mock(OperacaoMapper.class));

    service.comprar(new CompraRequest(1L, 2L, BigDecimal.ONE, null, null, null, null));
    service.vender(new VendaRequest(1L, 2L, BigDecimal.ONE, null, null, null));
    verify(cotacao, times(2)).consultar("TEST3", Mercado.BRASIL);
    verify(posicoes, times(2)).save(posicao);
  }

  private Acao acao() {
    Acao acao = new Acao();
    acao.setId(2L);
    acao.setTicker("TEST3");
    acao.setMercado(Mercado.BRASIL);
    acao.setMoeda(Moeda.BRL);
    return acao;
  }

}
